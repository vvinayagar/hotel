using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Dtos;

public sealed class CreateRoomCategoryRequest
{
    [Required]
    [MaxLength(80)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(300)]
    public string Description { get; set; } = string.Empty;

    [Range(0.01, 100000)]
    public decimal BaseRatePerNight { get; set; }

    [Range(1, 10)]
    public int MaxGuests { get; set; }
}
