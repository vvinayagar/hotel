namespace Finago.HotelBooking.Api.Dtos;

public sealed record LoyaltyCustomerDto(
    int CustomerId,
    string FullName,
    string Email,
    string Phone,
    string IdentificationNo,
    DateTime? MembershipApprovedAtUtc,
    decimal LoyaltyPoints,
    int TotalBookings,
    decimal LifetimeValue
);
