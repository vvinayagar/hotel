using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Dtos;

public sealed class UpdateRoomPricingRequest
{
    [Range(0.01, 100000)]
    public decimal? PricePerNight { get; set; }

    [Range(0, 100)]
    public decimal DiscountPercent { get; set; }
}
