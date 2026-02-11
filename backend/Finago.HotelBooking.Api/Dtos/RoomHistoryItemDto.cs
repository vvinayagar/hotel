namespace Finago.HotelBooking.Api.Dtos;

public sealed record RoomHistoryItemDto(
    DateTime OccurredAtUtc,
    string EventType,
    string Details,
    int? BookingId,
    int? CustomerId,
    string? CustomerName
);
