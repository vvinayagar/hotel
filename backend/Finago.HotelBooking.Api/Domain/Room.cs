using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Domain;

public sealed class Room
{
    public int Id { get; set; }

    [MaxLength(20)]
    public string Number { get; set; } = string.Empty;

    public int Floor { get; set; }

    [Range(0.01, 100000)]
    public decimal? PricePerNight { get; set; }

    [Range(0, 100)]
    public decimal DiscountPercent { get; set; }

    public bool IsBlocked { get; set; }

    [MaxLength(200)]
    public string? BlockReason { get; set; }

    public int RoomCategoryId { get; set; }

    public RoomCategory RoomCategory { get; set; } = null!;

    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();

    public ICollection<RoomAuditLog> AuditLogs { get; set; } = new List<RoomAuditLog>();
}
