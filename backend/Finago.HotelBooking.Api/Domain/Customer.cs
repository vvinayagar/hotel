using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Domain;

public sealed class Customer
{
    public int Id { get; set; }

    [MaxLength(120)]
    public string FullName { get; set; } = string.Empty;

    [MaxLength(255)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(40)]
    public string Phone { get; set; } = string.Empty;

    [MaxLength(40)]
    public string IdentificationNo { get; set; } = string.Empty;

    public bool IsLoyaltyMember { get; set; }

    public bool IsMembershipApprovalPending { get; set; }

    public decimal MembershipFeePaid { get; set; }

    public DateTime? MembershipApprovedAtUtc { get; set; }

    public decimal LoyaltyPoints { get; set; }

    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}
