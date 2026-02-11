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
[Route("api/rooms")]
public sealed class RoomsController(AppDbContext dbContext, IBookingService bookingService) : ControllerBase
{
    [HttpGet("categories")]
    public async Task<ActionResult<IReadOnlyList<RoomCategoryDto>>> GetCategories(CancellationToken cancellationToken)
    {
        var categories = await dbContext.RoomCategories
            .AsNoTracking()
            .OrderBy(category => category.Name)
            .Select(category => new RoomCategoryDto(
                category.Id,
                category.Name,
                category.Description,
                category.BaseRatePerNight,
                category.MaxGuests,
                category.Rooms.Count))
            .ToListAsync(cancellationToken);

        return Ok(categories);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost("categories")]
    public async Task<ActionResult<RoomCategoryDto>> CreateCategory(
        [FromBody] CreateRoomCategoryRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        var existing = await dbContext.RoomCategories
            .AnyAsync(category => category.Name.ToLower() == request.Name.Trim().ToLower(), cancellationToken);
        if (existing)
        {
            return BadRequest(new { message = "Category name already exists." });
        }

        var category = new RoomCategory
        {
            Name = request.Name.Trim(),
            Description = request.Description.Trim(),
            BaseRatePerNight = request.BaseRatePerNight,
            MaxGuests = request.MaxGuests
        };

        dbContext.RoomCategories.Add(category);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(new RoomCategoryDto(
            category.Id,
            category.Name,
            category.Description,
            category.BaseRatePerNight,
            category.MaxGuests,
            0));
    }

    [Authorize(Roles = "Staff,Admin")]
    [HttpGet("manage")]
    public async Task<ActionResult<IReadOnlyList<RoomManagementDto>>> GetRoomsForManagement(CancellationToken cancellationToken)
    {
        var rooms = await dbContext.Rooms
            .AsNoTracking()
            .Include(room => room.RoomCategory)
            .OrderBy(room => room.Number)
            .ToListAsync(cancellationToken);

        var response = rooms.Select(room => new RoomManagementDto(
            room.Id,
            room.Number,
            room.Floor,
            room.RoomCategoryId,
            room.RoomCategory.Name,
            room.RoomCategory.BaseRatePerNight,
            room.PricePerNight,
            room.DiscountPercent,
            CalculateEffectiveRate(room),
            room.IsBlocked,
            room.BlockReason)).ToList();

        return Ok(response);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<RoomManagementDto>> CreateRoom(
        [FromBody] CreateRoomRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        var category = await dbContext.RoomCategories
            .SingleOrDefaultAsync(existingCategory => existingCategory.Id == request.RoomCategoryId, cancellationToken);
        if (category is null)
        {
            return NotFound(new { message = "Room category not found." });
        }

        var normalizedRoomNo = request.Number.Trim();
        var roomExists = await dbContext.Rooms.AnyAsync(room => room.Number == normalizedRoomNo, cancellationToken);
        if (roomExists)
        {
            return BadRequest(new { message = "Room number already exists." });
        }

        var room = new Room
        {
            Number = normalizedRoomNo,
            Floor = request.Floor,
            RoomCategoryId = category.Id,
            PricePerNight = request.PricePerNight,
            DiscountPercent = request.DiscountPercent,
            IsBlocked = false,
            BlockReason = null
        };

        dbContext.Rooms.Add(room);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(new RoomManagementDto(
            room.Id,
            room.Number,
            room.Floor,
            room.RoomCategoryId,
            category.Name,
            category.BaseRatePerNight,
            room.PricePerNight,
            room.DiscountPercent,
            CalculateEffectiveRate(room, category.BaseRatePerNight),
            room.IsBlocked,
            room.BlockReason));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{roomId:int}/pricing")]
    public async Task<ActionResult<RoomManagementDto>> UpdatePricing(
        int roomId,
        [FromBody] UpdateRoomPricingRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        var room = await dbContext.Rooms
            .Include(existingRoom => existingRoom.RoomCategory)
            .SingleOrDefaultAsync(existingRoom => existingRoom.Id == roomId, cancellationToken);

        if (room is null)
        {
            return NotFound(new { message = "Room not found." });
        }

        room.PricePerNight = request.PricePerNight;
        room.DiscountPercent = request.DiscountPercent;

        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(MapRoom(room));
    }

    [Authorize(Roles = "Staff,Admin")]
    [HttpPut("{roomId:int}/block")]
    public async Task<ActionResult<RoomManagementDto>> UpdateBlockStatus(
        int roomId,
        [FromBody] UpdateRoomBlockRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        var room = await dbContext.Rooms
            .Include(existingRoom => existingRoom.RoomCategory)
            .SingleOrDefaultAsync(existingRoom => existingRoom.Id == roomId, cancellationToken);

        if (room is null)
        {
            return NotFound(new { message = "Room not found." });
        }

        room.IsBlocked = request.IsBlocked;
        room.BlockReason = request.IsBlocked ? request.Reason?.Trim() : null;

        dbContext.RoomAuditLogs.Add(new RoomAuditLog
        {
            RoomId = room.Id,
            EventType = request.IsBlocked ? AuditEventType.RoomBlocked : AuditEventType.RoomUnblocked,
            Details = request.IsBlocked
                ? $"Room blocked. Reason: {room.BlockReason ?? "No reason provided."}"
                : "Room unblocked.",
            OccurredAtUtc = DateTime.UtcNow
        });

        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(MapRoom(room));
    }

    [HttpGet("availability")]
    public async Task<ActionResult<AvailabilityResponse>> GetAvailability(
        [FromQuery] DateOnly checkInDate,
        [FromQuery] DateOnly checkOutDate,
        [FromQuery] int? categoryId,
        CancellationToken cancellationToken)
    {
        try
        {
            var rooms = await bookingService.GetAvailabilityAsync(checkInDate, checkOutDate, categoryId, cancellationToken);
            var nights = checkOutDate.DayNumber - checkInDate.DayNumber;

            return Ok(new AvailabilityResponse(
                checkInDate,
                checkOutDate,
                nights,
                rooms.Count,
                rooms));
        }
        catch (BookingValidationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [Authorize(Roles = "Staff,Admin")]
    [HttpGet("{roomId:int}/history")]
    public async Task<ActionResult<IReadOnlyList<RoomHistoryItemDto>>> GetRoomHistory(
        int roomId,
        CancellationToken cancellationToken)
    {
        var roomExists = await dbContext.Rooms
            .AsNoTracking()
            .AnyAsync(room => room.Id == roomId, cancellationToken);

        if (!roomExists)
        {
            return NotFound(new { message = "Room not found." });
        }

        var historyData = await dbContext.RoomAuditLogs
            .AsNoTracking()
            .Where(log => log.RoomId == roomId)
            .Include(log => log.Customer)
            .OrderByDescending(log => log.OccurredAtUtc)
            .ToListAsync(cancellationToken);

        var history = historyData
            .Select(log => new RoomHistoryItemDto(
                log.OccurredAtUtc,
                log.EventType.ToString(),
                log.Details,
                log.BookingId,
                log.CustomerId,
                log.Customer?.FullName))
            .ToList();

        return Ok(history);
    }

    private static RoomManagementDto MapRoom(Room room)
    {
        return new RoomManagementDto(
            room.Id,
            room.Number,
            room.Floor,
            room.RoomCategoryId,
            room.RoomCategory.Name,
            room.RoomCategory.BaseRatePerNight,
            room.PricePerNight,
            room.DiscountPercent,
            CalculateEffectiveRate(room),
            room.IsBlocked,
            room.BlockReason);
    }

    private static decimal CalculateEffectiveRate(Room room, decimal? categoryRate = null)
    {
        var baseRate = room.PricePerNight ?? categoryRate ?? room.RoomCategory.BaseRatePerNight;
        var discount = Math.Clamp(room.DiscountPercent, 0m, 100m);

        return decimal.Round(baseRate * (1m - discount / 100m), 2);
    }
}
