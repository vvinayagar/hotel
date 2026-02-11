namespace Finago.HotelBooking.Api.Dtos;

public sealed record RoomCategoryDto(
    int Id,
    string Name,
    string Description,
    decimal BaseRatePerNight,
    int MaxGuests,
    int RoomCount
);
