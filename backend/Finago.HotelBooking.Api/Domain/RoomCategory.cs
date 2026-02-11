using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Domain;

public sealed class RoomCategory
{
    public int Id { get; set; }

    [MaxLength(80)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(300)]
    public string Description { get; set; } = string.Empty;

    public decimal BaseRatePerNight { get; set; }

    [Range(1, 10)]
    public int MaxGuests { get; set; }

    public ICollection<Room> Rooms { get; set; } = new List<Room>();
}
