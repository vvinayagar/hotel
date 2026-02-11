namespace Finago.HotelBooking.Api.Dtos;

public sealed record StaffUserDto(
    int Id,
    string Username,
    string Role,
    bool IsActive,
    DateTime CreatedAtUtc
);
