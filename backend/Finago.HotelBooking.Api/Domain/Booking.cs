using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Domain;

public sealed class Booking
{
    public int Id { get; set; }

    public int RoomId { get; set; }

    public Room Room { get; set; } = null!;

    public int CustomerId { get; set; }

    public Customer Customer { get; set; } = null!;

    public DateOnly CheckInDate { get; set; }

    public DateOnly CheckOutDate { get; set; }

    public int Guests { get; set; }

    public BookingSource Source { get; set; }

    public BookingStatus Status { get; set; } = BookingStatus.Confirmed;

    public decimal TotalAmount { get; set; }

    public decimal LoyaltyPointsRedeemed { get; set; }

    public decimal LoyaltyPointsEarned { get; set; }

    public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.Pending;

    public decimal AmountPaid { get; set; }

    [MaxLength(120)]
    public string? PaymentReference { get; set; }

    public DateTime? PaymentUpdatedAtUtc { get; set; }

    [MaxLength(500)]
    public string? Notes { get; set; }

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    public DateTime? CancelledAtUtc { get; set; }

    public ICollection<RoomAuditLog> AuditLogs { get; set; } = new List<RoomAuditLog>();
}
