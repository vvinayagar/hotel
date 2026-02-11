using Finago.HotelBooking.Api.Data;
using Finago.HotelBooking.Api.Domain;
using Finago.HotelBooking.Api.Dtos;
using Finago.HotelBooking.Api.Services.Exceptions;
using Microsoft.EntityFrameworkCore;

namespace Finago.HotelBooking.Api.Services;

public sealed class BookingService(AppDbContext dbContext) : IBookingService
{
    public async Task<IReadOnlyList<RoomAvailabilityDto>> GetAvailabilityAsync(
        DateOnly checkInDate,
        DateOnly checkOutDate,
        int? categoryId,
        CancellationToken cancellationToken = default)
    {
        EnsureValidDateRange(checkInDate, checkOutDate);

        var roomsQuery = dbContext.Rooms
            .AsNoTracking()
            .Include(room => room.RoomCategory)
            .Where(room => !room.IsBlocked)
            .Where(room =>
                !dbContext.Bookings.Any(
                    booking =>
                        booking.RoomId == room.Id &&
                        booking.Status == BookingStatus.Confirmed &&
                        booking.CheckInDate < checkOutDate &&
                        booking.CheckOutDate > checkInDate))
            .AsQueryable();

        if (categoryId.HasValue)
        {
            roomsQuery = roomsQuery.Where(room => room.RoomCategoryId == categoryId.Value);
        }

        return await roomsQuery
            .OrderBy(room => room.Number)
            .Select(room => new RoomAvailabilityDto(
                room.Id,
                room.Number,
                room.Floor,
                room.RoomCategoryId,
                room.RoomCategory.Name,
                room.RoomCategory.MaxGuests,
                decimal.Round(
                    (room.PricePerNight ?? room.RoomCategory.BaseRatePerNight) * (1m - (room.DiscountPercent / 100m)),
                    2)))
            .ToListAsync(cancellationToken);
    }

    public async Task<BookingDetailsDto> CreateBookingAsync(
        CreateBookingRequest request,
        CancellationToken cancellationToken = default)
    {
        EnsureValidDateRange(request.CheckInDate, request.CheckOutDate);

        if (request.RoomId is null && request.CategoryId is null)
        {
            throw new BookingValidationException("Either roomId or categoryId is required.");
        }

        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var identificationNo = request.IdentificationNo.Trim();
        if (string.IsNullOrWhiteSpace(identificationNo))
        {
            throw new BookingValidationException("Identification number is required.");
        }

        var customer = await dbContext.Customers
            .SingleOrDefaultAsync(
                existingCustomer => existingCustomer.IdentificationNo == identificationNo,
                cancellationToken);

        if (customer is null)
        {
            var existingCustomerByEmail = await dbContext.Customers
                .SingleOrDefaultAsync(
                    existingCustomer => existingCustomer.Email == normalizedEmail,
                    cancellationToken);

            if (existingCustomerByEmail is not null)
            {
                throw new BookingValidationException(
                    "Email is already used with a different identification number.");
            }
        }

        if (customer is null)
        {
            customer = new Customer
            {
                FullName = request.FullName.Trim(),
                Email = normalizedEmail,
                Phone = request.Phone.Trim(),
                IdentificationNo = identificationNo,
                IsLoyaltyMember = false,
                IsMembershipApprovalPending = request.IsLoyaltyMember,
                MembershipFeePaid = 0m,
                MembershipApprovedAtUtc = null
            };
            dbContext.Customers.Add(customer);
        }
        else
        {
            customer.FullName = request.FullName.Trim();
            customer.Email = normalizedEmail;
            customer.Phone = request.Phone.Trim();
            customer.IdentificationNo = identificationNo;

            if (request.IsLoyaltyMember && !customer.IsLoyaltyMember)
            {
                customer.IsMembershipApprovalPending = true;
            }
        }

        Room? selectedRoom;
        if (request.RoomId.HasValue)
        {
            selectedRoom = await dbContext.Rooms
                .Include(room => room.RoomCategory)
                .SingleOrDefaultAsync(room => room.Id == request.RoomId.Value, cancellationToken);

            if (selectedRoom is null)
            {
                throw new BookingValidationException("Selected room does not exist.");
            }

            if (selectedRoom.IsBlocked)
            {
                throw new BookingConflictException("Selected room is currently blocked and unavailable.");
            }

            var isAvailable = await IsRoomAvailableAsync(
                selectedRoom.Id,
                request.CheckInDate,
                request.CheckOutDate,
                cancellationToken);
            if (!isAvailable)
            {
                throw new BookingConflictException("Selected room is not available for the requested dates.");
            }

            if (request.CategoryId.HasValue && selectedRoom.RoomCategoryId != request.CategoryId.Value)
            {
                throw new BookingValidationException("The selected room does not match the requested category.");
            }
        }
        else
        {
            selectedRoom = await dbContext.Rooms
                .Include(room => room.RoomCategory)
                .Where(room => room.RoomCategoryId == request.CategoryId)
                .Where(room => !room.IsBlocked)
                .Where(room => !dbContext.Bookings.Any(
                    booking =>
                        booking.RoomId == room.Id &&
                        booking.Status == BookingStatus.Confirmed &&
                        booking.CheckInDate < request.CheckOutDate &&
                        booking.CheckOutDate > request.CheckInDate))
                .OrderBy(room => room.Number)
                .FirstOrDefaultAsync(cancellationToken);

            if (selectedRoom is null)
            {
                throw new BookingConflictException("No rooms are available in this category for the requested dates.");
            }
        }

        if (request.Guests > selectedRoom.RoomCategory.MaxGuests)
        {
            throw new BookingValidationException(
                $"Room {selectedRoom.Number} allows up to {selectedRoom.RoomCategory.MaxGuests} guest(s).");
        }

        var nights = request.CheckOutDate.DayNumber - request.CheckInDate.DayNumber;
        var effectiveRate = CalculateEffectiveNightRate(selectedRoom);
        var totalAmount = nights * effectiveRate;
        var loyaltyPointsToRedeem = decimal.Round(Math.Max(0m, request.LoyaltyPointsToRedeem), 2);

        if (loyaltyPointsToRedeem > 0m)
        {
            if (!customer.IsLoyaltyMember)
            {
                throw new BookingValidationException("Only active loyalty customers can redeem points.");
            }

            if (customer.LoyaltyPoints < loyaltyPointsToRedeem)
            {
                throw new BookingValidationException("Insufficient loyalty points for redemption.");
            }

            if (loyaltyPointsToRedeem > totalAmount)
            {
                throw new BookingValidationException("Loyalty point redemption cannot exceed booking total.");
            }
        }

        if (loyaltyPointsToRedeem > 0m)
        {
            customer.LoyaltyPoints = decimal.Round(customer.LoyaltyPoints - loyaltyPointsToRedeem, 2);
        }

        var amountPaidOnCreate = loyaltyPointsToRedeem;

        var booking = new Booking
        {
            RoomId = selectedRoom.Id,
            Customer = customer,
            CheckInDate = request.CheckInDate,
            CheckOutDate = request.CheckOutDate,
            Guests = request.Guests,
            Source = request.Source,
            Status = BookingStatus.Confirmed,
            TotalAmount = totalAmount,
            LoyaltyPointsRedeemed = loyaltyPointsToRedeem,
            LoyaltyPointsEarned = 0m,
            AmountPaid = amountPaidOnCreate,
            PaymentStatus = DeterminePaymentStatus(amountPaidOnCreate, totalAmount),
            PaymentUpdatedAtUtc = amountPaidOnCreate > 0m ? DateTime.UtcNow : null,
            Notes = request.Notes?.Trim(),
            CreatedAtUtc = DateTime.UtcNow
        };

        dbContext.Bookings.Add(booking);

        dbContext.RoomAuditLogs.Add(new RoomAuditLog
        {
            RoomId = selectedRoom.Id,
            Booking = booking,
            Customer = customer,
            EventType = AuditEventType.BookingCreated,
            Details = loyaltyPointsToRedeem > 0m
                ? $"Booking created via {request.Source}. Loyalty points redeemed: {loyaltyPointsToRedeem:0.00}."
                : $"Booking created via {request.Source}.",
            OccurredAtUtc = DateTime.UtcNow
        });

        await dbContext.SaveChangesAsync(cancellationToken);

        await dbContext.Entry(booking).Reference(existingBooking => existingBooking.Room).LoadAsync(cancellationToken);
        await dbContext.Entry(booking.Room).Reference(room => room.RoomCategory).LoadAsync(cancellationToken);
        await dbContext.Entry(booking).Reference(existingBooking => existingBooking.Customer).LoadAsync(cancellationToken);

        return MapBooking(booking);
    }

    public async Task<BookingDetailsDto?> CancelBookingAsync(
        int bookingId,
        string? reason,
        CancellationToken cancellationToken = default)
    {
        var booking = await dbContext.Bookings
            .Include(existingBooking => existingBooking.Room)
            .ThenInclude(room => room.RoomCategory)
            .Include(existingBooking => existingBooking.Customer)
            .SingleOrDefaultAsync(existingBooking => existingBooking.Id == bookingId, cancellationToken);

        if (booking is null)
        {
            return null;
        }

        if (booking.Status == BookingStatus.Cancelled)
        {
            throw new BookingValidationException("Booking is already cancelled.");
        }

        booking.Status = BookingStatus.Cancelled;
        booking.CancelledAtUtc = DateTime.UtcNow;

        if (booking.LoyaltyPointsRedeemed > 0m)
        {
            booking.Customer.LoyaltyPoints = decimal.Round(
                booking.Customer.LoyaltyPoints + booking.LoyaltyPointsRedeemed,
                2);
        }

        if (booking.LoyaltyPointsEarned > 0m)
        {
            booking.Customer.LoyaltyPoints = decimal.Round(
                Math.Max(0m, booking.Customer.LoyaltyPoints - booking.LoyaltyPointsEarned),
                2);
        }

        var cancellationReason = string.IsNullOrWhiteSpace(reason)
            ? "No reason provided."
            : reason.Trim();

        dbContext.RoomAuditLogs.Add(new RoomAuditLog
        {
            RoomId = booking.RoomId,
            BookingId = booking.Id,
            CustomerId = booking.CustomerId,
            EventType = AuditEventType.BookingCancelled,
            Details =
                $"Booking cancelled. Reason: {cancellationReason}. " +
                $"Refunded points: {booking.LoyaltyPointsRedeemed:0.00}. " +
                $"Reversed earned points: {booking.LoyaltyPointsEarned:0.00}.",
            OccurredAtUtc = booking.CancelledAtUtc.Value
        });

        await dbContext.SaveChangesAsync(cancellationToken);

        return MapBooking(booking);
    }

    public async Task<BookingDetailsDto?> RecordPaymentAsync(
        int bookingId,
        decimal amountPaid,
        decimal loyaltyPointsToRedeem,
        string? paymentReference,
        CancellationToken cancellationToken = default)
    {
        if (amountPaid < 0m)
        {
            throw new BookingValidationException("Payment amount cannot be negative.");
        }

        if (loyaltyPointsToRedeem < 0m)
        {
            throw new BookingValidationException("Loyalty points to redeem cannot be negative.");
        }

        amountPaid = decimal.Round(amountPaid, 2);
        loyaltyPointsToRedeem = decimal.Round(loyaltyPointsToRedeem, 2);

        if (amountPaid <= 0m && loyaltyPointsToRedeem <= 0m)
        {
            throw new BookingValidationException("Provide payment amount or loyalty point redemption.");
        }

        var booking = await dbContext.Bookings
            .Include(existingBooking => existingBooking.Room)
            .ThenInclude(room => room.RoomCategory)
            .Include(existingBooking => existingBooking.Customer)
            .SingleOrDefaultAsync(existingBooking => existingBooking.Id == bookingId, cancellationToken);

        if (booking is null)
        {
            return null;
        }

        if (booking.Status == BookingStatus.Cancelled)
        {
            throw new BookingValidationException("Cannot record payment for a cancelled booking.");
        }

        if (loyaltyPointsToRedeem > 0m && !booking.Customer.IsLoyaltyMember)
        {
            throw new BookingValidationException("Only active loyalty customers can redeem points.");
        }

        if (loyaltyPointsToRedeem > booking.Customer.LoyaltyPoints)
        {
            throw new BookingValidationException("Insufficient loyalty points for redemption.");
        }

        var outstanding = decimal.Round(Math.Max(0m, booking.TotalAmount - booking.AmountPaid), 2);
        if (amountPaid + loyaltyPointsToRedeem > outstanding)
        {
            throw new BookingValidationException("Payment plus points redemption exceeds outstanding amount.");
        }

        if (amountPaid > 0m)
        {
            booking.AmountPaid = decimal.Round(booking.AmountPaid + amountPaid, 2);

            if (booking.Customer.IsLoyaltyMember)
            {
                booking.LoyaltyPointsEarned = decimal.Round(booking.LoyaltyPointsEarned + amountPaid, 2);
                booking.Customer.LoyaltyPoints = decimal.Round(booking.Customer.LoyaltyPoints + amountPaid, 2);
            }
        }

        if (loyaltyPointsToRedeem > 0m)
        {
            booking.LoyaltyPointsRedeemed = decimal.Round(booking.LoyaltyPointsRedeemed + loyaltyPointsToRedeem, 2);
            booking.AmountPaid = decimal.Round(booking.AmountPaid + loyaltyPointsToRedeem, 2);
            booking.Customer.LoyaltyPoints = decimal.Round(booking.Customer.LoyaltyPoints - loyaltyPointsToRedeem, 2);
        }

        booking.PaymentUpdatedAtUtc = DateTime.UtcNow;

        if (!string.IsNullOrWhiteSpace(paymentReference))
        {
            booking.PaymentReference = paymentReference.Trim();
        }

        booking.PaymentStatus = DeterminePaymentStatus(booking.AmountPaid, booking.TotalAmount);

        dbContext.RoomAuditLogs.Add(new RoomAuditLog
        {
            RoomId = booking.RoomId,
            BookingId = booking.Id,
            CustomerId = booking.CustomerId,
            EventType = AuditEventType.PaymentRecorded,
            Details =
                $"Payment recorded: cash {amountPaid:0.00}, points redeemed {loyaltyPointsToRedeem:0.00} " +
                $"({booking.PaymentReference ?? "No reference"}).",
            OccurredAtUtc = booking.PaymentUpdatedAtUtc.Value
        });

        await dbContext.SaveChangesAsync(cancellationToken);

        return MapBooking(booking);
    }

    private async Task<bool> IsRoomAvailableAsync(
        int roomId,
        DateOnly checkInDate,
        DateOnly checkOutDate,
        CancellationToken cancellationToken)
    {
        var overlappingBookingExists = await dbContext.Bookings
            .AsNoTracking()
            .AnyAsync(
                booking =>
                    booking.RoomId == roomId &&
                    booking.Status == BookingStatus.Confirmed &&
                    booking.CheckInDate < checkOutDate &&
                    booking.CheckOutDate > checkInDate,
                cancellationToken);

        return !overlappingBookingExists;
    }

    private static void EnsureValidDateRange(DateOnly checkInDate, DateOnly checkOutDate)
    {
        if (checkInDate == default || checkOutDate == default)
        {
            throw new BookingValidationException("Both checkInDate and checkOutDate are required.");
        }

        if (checkOutDate <= checkInDate)
        {
            throw new BookingValidationException("checkOutDate must be after checkInDate.");
        }
    }

    private static BookingDetailsDto MapBooking(Booking booking)
    {
        var nights = booking.CheckOutDate.DayNumber - booking.CheckInDate.DayNumber;

        return new BookingDetailsDto(
            booking.Id,
            booking.Status.ToString(),
            booking.CheckInDate,
            booking.CheckOutDate,
            nights,
            booking.Guests,
            booking.TotalAmount,
            booking.LoyaltyPointsRedeemed,
            booking.LoyaltyPointsEarned,
            booking.PaymentStatus.ToString(),
            booking.AmountPaid,
            booking.PaymentReference,
            booking.PaymentUpdatedAtUtc,
            booking.Source.ToString(),
            booking.CreatedAtUtc,
            booking.CancelledAtUtc,
            booking.RoomId,
            booking.Room.Number,
            booking.Room.RoomCategory.Name,
            booking.CustomerId,
            booking.Customer.FullName,
            booking.Customer.Email,
            booking.Customer.Phone,
            booking.Customer.IdentificationNo,
            booking.Customer.IsLoyaltyMember,
            booking.Customer.LoyaltyPoints,
            booking.Notes);
    }

    private static decimal CalculateEffectiveNightRate(Room room)
    {
        var baseRate = room.PricePerNight ?? room.RoomCategory.BaseRatePerNight;
        var discount = Math.Clamp(room.DiscountPercent, 0m, 100m);

        return decimal.Round(baseRate * (1m - discount / 100m), 2);
    }

    private static PaymentStatus DeterminePaymentStatus(decimal amountPaid, decimal totalAmount)
    {
        return amountPaid switch
        {
            <= 0m => PaymentStatus.Pending,
            var amount when amount >= totalAmount => PaymentStatus.Paid,
            _ => PaymentStatus.PartiallyPaid
        };
    }
}
