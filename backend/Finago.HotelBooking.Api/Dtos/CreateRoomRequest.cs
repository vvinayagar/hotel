using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Dtos;

public sealed class CreateRoomRequest
{
    [Required]
    [MaxLength(20)]
    public string Number { get; set; } = string.Empty;

    [Range(1, 100)]
    public int Floor { get; set; }

    public int RoomCategoryId { get; set; }

    [Range(0.01, 100000)]
    public decimal? PricePerNight { get; set; }

    [Range(0, 100)]
    public decimal DiscountPercent { get; set; }
}
