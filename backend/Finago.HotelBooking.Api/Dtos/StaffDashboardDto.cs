namespace Finago.HotelBooking.Api.Dtos;

public sealed record RoomStatusDto(
    int RoomId,
    string RoomNumber,
    string Category,
    string Status,
    string? BlockReason,
    string? GuestName,
    DateOnly? CheckInDate,
    DateOnly? CheckOutDate
);

public sealed record StaffDashboardDto(
    DateOnly Date,
    int TotalRooms,
    int OccupiedRooms,
    int AvailableRooms,
    int BlockedRooms,
    int CheckInsToday,
    int CheckOutsToday,
    decimal OccupancyRate,
    IReadOnlyList<RoomStatusDto> Rooms,
    IReadOnlyList<BookingListItemDto> RecentBookings,
    IReadOnlyList<RoomHistoryItemDto> RecentAuditEvents
);
