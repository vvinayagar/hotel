namespace Finago.HotelBooking.Api.Dtos;

public sealed record RoomManagementDto(
    int RoomId,
    string RoomNumber,
    int Floor,
    int CategoryId,
    string CategoryName,
    decimal BaseRatePerNight,
    decimal? PricePerNight,
    decimal DiscountPercent,
    decimal EffectiveRatePerNight,
    bool IsBlocked,
    string? BlockReason
);
