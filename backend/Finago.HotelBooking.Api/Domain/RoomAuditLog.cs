using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Domain;

public sealed class RoomAuditLog
{
    public int Id { get; set; }

    public int RoomId { get; set; }

    public Room Room { get; set; } = null!;

    public int? BookingId { get; set; }

    public Booking? Booking { get; set; }

    public int? CustomerId { get; set; }

    public Customer? Customer { get; set; }

    public AuditEventType EventType { get; set; }

    [MaxLength(600)]
    public string Details { get; set; } = string.Empty;

    public DateTime OccurredAtUtc { get; set; } = DateTime.UtcNow;
}
