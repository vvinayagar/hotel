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
[Route("api/staff")]
public sealed class StaffController(AppDbContext dbContext, IStaffAuthService staffAuthService) : ControllerBase
{
    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<ActionResult<StaffLoginResponse>> Login(
        [FromBody] StaffLoginRequest request,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest(new { message = "Username and password are required." });
        }

        var loginResponse = await staffAuthService.LoginAsync(request.Username.Trim(), request.Password, cancellationToken);
        if (loginResponse is null)
        {
            return Unauthorized(new { message = "Invalid credentials." });
        }

        return Ok(loginResponse);
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("users")]
    public async Task<ActionResult<IReadOnlyList<StaffUserDto>>> GetStaffUsers(CancellationToken cancellationToken)
    {
        var users = await staffAuthService.GetStaffUsersAsync(cancellationToken);
        return Ok(users);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost("users")]
    public async Task<ActionResult<StaffUserDto>> CreateStaffUser(
        [FromBody] CreateStaffUserRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        try
        {
            var user = await staffAuthService.CreateStaffUserAsync(request, cancellationToken);
            return Ok(user);
        }
        catch (BookingValidationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [Authorize(Roles = "Staff,Admin")]
    [HttpGet("dashboard")]
    public async Task<ActionResult<StaffDashboardDto>> GetDashboard(
        [FromQuery] DateOnly? date,
        CancellationToken cancellationToken)
    {
        var targetDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);

        var rooms = await dbContext.Rooms
            .AsNoTracking()
            .Include(room => room.RoomCategory)
            .OrderBy(room => room.Number)
            .ToListAsync(cancellationToken);

        var activeBookings = await dbContext.Bookings
            .AsNoTracking()
            .Include(booking => booking.Customer)
            .Where(booking => booking.Status == BookingStatus.Confirmed)
            .Where(booking => booking.CheckInDate <= targetDate && booking.CheckOutDate > targetDate)
            .ToListAsync(cancellationToken);

        var activeBookingsByRoom = activeBookings.ToDictionary(booking => booking.RoomId, booking => booking);

        var roomStatuses = rooms
            .Select(room =>
            {
                activeBookingsByRoom.TryGetValue(room.Id, out var booking);

                var status = room.IsBlocked
                    ? "Blocked"
                    : booking is null
                        ? "Available"
                        : "Occupied";

                return new RoomStatusDto(
                    room.Id,
                    room.Number,
                    room.RoomCategory.Name,
                    status,
                    room.IsBlocked ? room.BlockReason : null,
                    booking?.Customer.FullName,
                    booking?.CheckInDate,
                    booking?.CheckOutDate);
            })
            .ToList();

        var blockedRooms = rooms.Count(room => room.IsBlocked);
        var totalRooms = rooms.Count;
        var occupiedRooms = activeBookingsByRoom.Count;
        var availableRooms = Math.Max(0, totalRooms - occupiedRooms - blockedRooms);
        var occupancyRate = totalRooms == 0 ? 0m : Math.Round((decimal)occupiedRooms / totalRooms * 100m, 2);

        var checkInsToday = await dbContext.Bookings
            .AsNoTracking()
            .CountAsync(
                booking =>
                    booking.Status == BookingStatus.Confirmed &&
                    booking.CheckInDate == targetDate,
                cancellationToken);

        var checkOutsToday = await dbContext.Bookings
            .AsNoTracking()
            .CountAsync(
                booking =>
                    booking.Status == BookingStatus.Confirmed &&
                    booking.CheckOutDate == targetDate,
                cancellationToken);

        var recentBookingsData = await dbContext.Bookings
            .AsNoTracking()
            .Include(booking => booking.Room)
            .ThenInclude(room => room.RoomCategory)
            .Include(booking => booking.Customer)
            .OrderByDescending(booking => booking.CreatedAtUtc)
            .Take(20)
            .ToListAsync(cancellationToken);

        var recentBookings = recentBookingsData
            .Select(booking => new BookingListItemDto(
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
                booking.CreatedAtUtc))
            .ToList();

        var recentAuditData = await dbContext.RoomAuditLogs
            .AsNoTracking()
            .Include(log => log.Customer)
            .OrderByDescending(log => log.OccurredAtUtc)
            .Take(30)
            .ToListAsync(cancellationToken);

        var recentAuditEvents = recentAuditData
            .Select(log => new RoomHistoryItemDto(
                log.OccurredAtUtc,
                log.EventType.ToString(),
                log.Details,
                log.BookingId,
                log.CustomerId,
                log.Customer?.FullName))
            .ToList();

        return Ok(new StaffDashboardDto(
            targetDate,
            totalRooms,
            occupiedRooms,
            availableRooms,
            blockedRooms,
            checkInsToday,
            checkOutsToday,
            occupancyRate,
            roomStatuses,
            recentBookings,
            recentAuditEvents));
    }
}
