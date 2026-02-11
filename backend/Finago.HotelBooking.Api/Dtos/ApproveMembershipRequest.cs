using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Dtos;

public sealed class ApproveMembershipRequest
{
    [Required]
    [MaxLength(40)]
    public string IdentificationNo { get; set; } = string.Empty;

    [Range(0.01, 100000)]
    public decimal AmountPaid { get; set; }
}
