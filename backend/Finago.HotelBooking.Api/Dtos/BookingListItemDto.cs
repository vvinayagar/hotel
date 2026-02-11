namespace Finago.HotelBooking.Api.Dtos;

public sealed record BookingListItemDto(
    int BookingId,
    string Status,
    DateOnly CheckInDate,
    DateOnly CheckOutDate,
    int Guests,
    decimal TotalAmount,
    decimal LoyaltyPointsRedeemed,
    string PaymentStatus,
    decimal AmountPaid,
    string Source,
    int RoomId,
    string RoomNumber,
    string RoomCategory,
    int CustomerId,
    string CustomerName,
    string CustomerEmail,
    string CustomerPhone,
    string CustomerIdentificationNo,
    DateTime CreatedAtUtc
);
