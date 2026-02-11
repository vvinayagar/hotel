namespace Finago.HotelBooking.Api.Dtos;

public sealed record StaffLoginResponse(
    string AccessToken,
    string TokenType,
    DateTime ExpiresAtUtc,
    string Username,
    string Role);
