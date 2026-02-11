namespace Finago.HotelBooking.Api.Dtos;

public sealed record RoomAvailabilityDto(
    int RoomId,
    string RoomNumber,
    int Floor,
    int CategoryId,
    string CategoryName,
    int MaxGuests,
    decimal RatePerNight
);
