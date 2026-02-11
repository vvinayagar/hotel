namespace Finago.HotelBooking.Api.Dtos;

public sealed record CustomerLookupDto(
    int CustomerId,
    string FullName,
    string Email,
    string Phone,
    string IdentificationNo,
    bool IsLoyaltyMember,
    bool IsLoyaltyPending,
    decimal LoyaltyPoints
);
