using Finago.HotelBooking.Api.Data;
using Finago.HotelBooking.Api.Domain;
using Finago.HotelBooking.Api.Dtos;
using Finago.HotelBooking.Api.Services;
using Finago.HotelBooking.Api.Services.Exceptions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Finago.HotelBooking.Api.Controllers;

[ApiController]
[Route("api/bookings")]
public sealed class BookingsController(AppDbContext dbContext, IBookingService bookingService) : ControllerBase
{
    [Authorize(Roles = "Staff,Admin")]
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<BookingListItemDto>>> GetBookings(
        [FromQuery] DateOnly? from,
        [FromQuery] DateOnly? to,
        [FromQuery] string? source,
        CancellationToken cancellationToken)
    {
        var query = BuildBookingsQuery();

        if (from.HasValue)
        {
            query = query.Where(booking => booking.CheckOutDate > from.Value);
        }

        if (to.HasValue)
        {
            query = query.Where(booking => booking.CheckInDate < to.Value);
        }

        if (!string.IsNullOrWhiteSpace(source))
        {
            if (!Enum.TryParse<BookingSource>(source, true, out var parsedSource))
            {
                return BadRequest(new { message = "Invalid source value." });
            }

            query = query.Where(booking => booking.Source == parsedSource);
        }

        var bookings = await query
            .OrderByDescending(booking => booking.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        return Ok(bookings.Select(MapBookingListItem).ToList());
    }

    [Authorize(Roles = "Staff,Admin")]
    [HttpGet("search")]
    public async Task<ActionResult<IReadOnlyList<BookingListItemDto>>> SearchBookings(
        [FromQuery] string? phone,
        [FromQuery] string? identificationNo,
        [FromQuery] string? source,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(phone) && string.IsNullOrWhiteSpace(identificationNo) && string.IsNullOrWhiteSpace(source))
        {
            return BadRequest(new { message = "Provide at least one filter: phone, identificationNo, or source." });
        }

        var query = BuildBookingsQuery();

        if (!string.IsNullOrWhiteSpace(phone))
        {
            var normalizedPhone = phone.Trim();
            query = query.Where(booking => booking.Customer.Phone.Contains(normalizedPhone));
        }

        if (!string.IsNullOrWhiteSpace(identificationNo))
        {
            var normalizedId = identificationNo.Trim();
            query = query.Where(booking => booking.Customer.IdentificationNo.Contains(normalizedId));
        }

        if (!string.IsNullOrWhiteSpace(source))
        {
            if (!Enum.TryParse<BookingSource>(source, true, out var parsedSource))
            {
                return BadRequest(new { message = "Invalid source value." });
            }

            query = query.Where(booking => booking.Source == parsedSource);
        }

        var bookings = await query
            .OrderByDescending(booking => booking.CreatedAtUtc)
            .Take(100)
            .ToListAsync(cancellationToken);

        return Ok(bookings.Select(MapBookingListItem).ToList());
    }

    [HttpPost]
    public async Task<ActionResult<BookingDetailsDto>> CreateBooking(
        [FromBody] CreateBookingRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        try
        {
            var booking = await bookingService.CreateBookingAsync(request, cancellationToken);
            return CreatedAtAction(nameof(GetBookings), new { bookingId = booking.BookingId }, booking);
        }
        catch (BookingValidationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
        catch (BookingConflictException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = "Staff,Admin")]
    [HttpPost("{bookingId:int}/cancel")]
    public async Task<ActionResult<BookingDetailsDto>> CancelBooking(
        int bookingId,
        [FromBody] CancelBookingRequest? request,
        CancellationToken cancellationToken)
    {
        try
        {
            var booking = await bookingService.CancelBookingAsync(bookingId, request?.Reason, cancellationToken);

            if (booking is null)
            {
                return NotFound(new { message = "Booking not found." });
            }

            return Ok(booking);
        }
        catch (BookingValidationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [Authorize(Roles = "Staff,Admin")]
    [HttpPost("{bookingId:int}/payment")]
    public async Task<ActionResult<BookingDetailsDto>> RecordPayment(
        int bookingId,
        [FromBody] RecordBookingPaymentRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        try
        {
            var booking = await bookingService.RecordPaymentAsync(
                bookingId,
                request.AmountPaid,
                request.LoyaltyPointsToRedeem,
                request.PaymentReference,
                cancellationToken);

            if (booking is null)
            {
                return NotFound(new { message = "Booking not found." });
            }

            return Ok(booking);
        }
        catch (BookingValidationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    private IQueryable<Booking> BuildBookingsQuery()
    {
        return dbContext.Bookings
            .AsNoTracking()
            .Include(booking => booking.Room)
            .ThenInclude(room => room.RoomCategory)
            .Include(booking => booking.Customer)
            .AsQueryable();
    }

    private static BookingListItemDto MapBookingListItem(Booking booking)
    {
        return new BookingListItemDto(
            booking.Id,
            booking.Status.ToString(),
            booking.CheckInDate,
            booking.CheckOutDate,
            booking.Guests,
            booking.TotalAmount,
            booking.LoyaltyPointsRedeemed,
            booking.PaymentStatus.ToString(),
            booking.AmountPaid,
            booking.Source.ToString(),
            booking.RoomId,
            booking.Room.Number,
            booking.Room.RoomCategory.Name,
            booking.CustomerId,
            booking.Customer.FullName,
            booking.Customer.Email,
            booking.Customer.Phone,
            booking.Customer.IdentificationNo,
            booking.CreatedAtUtc);
    }
}
