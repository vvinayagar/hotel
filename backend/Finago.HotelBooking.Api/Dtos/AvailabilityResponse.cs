namespace Finago.HotelBooking.Api.Dtos;

public sealed record AvailabilityResponse(
    DateOnly CheckInDate,
    DateOnly CheckOutDate,
    int Nights,
    int TotalAvailable,
    IReadOnlyList<RoomAvailabilityDto> Rooms
);
