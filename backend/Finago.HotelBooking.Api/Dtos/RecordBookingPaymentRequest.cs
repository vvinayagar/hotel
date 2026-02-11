using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Dtos;

public sealed class RecordBookingPaymentRequest
{
    [Range(0, 1000000)]
    public decimal AmountPaid { get; set; }

    [Range(0, 1000000)]
    public decimal LoyaltyPointsToRedeem { get; set; }

    [MaxLength(120)]
    public string? PaymentReference { get; set; }
}
