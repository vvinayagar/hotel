namespace Finago.HotelBooking.Api.Configuration;

public sealed class StaffAuthOptions
{
    public const string SectionName = "StaffAuth";

    public string StaffUsername { get; init; } = "staff";

    public string StaffPassword { get; init; } = "staff123";

    public string AdminUsername { get; init; } = "admin";

    public string AdminPassword { get; init; } = "admin123";

    public string JwtKey { get; init; } = string.Empty;

    public string Issuer { get; init; } = "Finago.HotelBooking.Api";

    public string Audience { get; init; } = "Finago.HotelBooking.Frontend";

    public int TokenExpirationMinutes { get; init; } = 120;
}
