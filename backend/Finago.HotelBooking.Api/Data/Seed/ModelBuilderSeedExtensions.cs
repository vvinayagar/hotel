using Finago.HotelBooking.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace Finago.HotelBooking.Api.Data.Seed;

public static class ModelBuilderSeedExtensions
{
    public static void ApplyHotelSeedData(this ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<StaffUser>().HasData(
            HotelSeedData.StaffUsers.Select(user => new
            {
                user.Id,
                user.Username,
                user.Password,
                user.Role,
                user.IsActive,
                user.CreatedAtUtc
            }));

        modelBuilder.Entity<RoomCategory>().HasData(
            HotelSeedData.RoomCategories.Select(category => new
            {
                category.Id,
                category.Name,
                category.Description,
                category.BaseRatePerNight,
                category.MaxGuests
            }));

        modelBuilder.Entity<Room>().HasData(
            HotelSeedData.Rooms.Select(room => new
            {
                room.Id,
                room.Number,
                room.Floor,
                room.PricePerNight,
                room.DiscountPercent,
                room.IsBlocked,
                room.BlockReason,
                room.RoomCategoryId
            }));

        modelBuilder.Entity<Customer>().HasData(
            HotelSeedData.Customers.Select(customer => new
            {
                customer.Id,
                customer.FullName,
                customer.Email,
                customer.Phone,
                customer.IdentificationNo,
                customer.IsLoyaltyMember,
                customer.IsMembershipApprovalPending,
                customer.MembershipFeePaid,
                customer.MembershipApprovedAtUtc,
                customer.LoyaltyPoints
            }));

        modelBuilder.Entity<Booking>().HasData(
            HotelSeedData.Bookings.Select(booking => new
            {
                booking.Id,
                booking.RoomId,
                booking.CustomerId,
                booking.CheckInDate,
                booking.CheckOutDate,
                booking.Guests,
                booking.Source,
                booking.Status,
                booking.TotalAmount,
                booking.LoyaltyPointsRedeemed,
                booking.LoyaltyPointsEarned,
                booking.PaymentStatus,
                booking.AmountPaid,
                booking.PaymentReference,
                booking.PaymentUpdatedAtUtc,
                booking.Notes,
                booking.CreatedAtUtc,
                booking.CancelledAtUtc
            }));

        modelBuilder.Entity<RoomAuditLog>().HasData(
            HotelSeedData.RoomAuditLogs.Select(log => new
            {
                log.Id,
                log.RoomId,
                log.BookingId,
                log.CustomerId,
                log.EventType,
                log.Details,
                log.OccurredAtUtc
            }));
    }
}
