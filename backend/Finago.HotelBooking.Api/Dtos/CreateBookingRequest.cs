using Finago.HotelBooking.Api.Domain;
using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Dtos;

public sealed class CreateBookingRequest
{
    [Required]
    [MaxLength(120)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [MaxLength(255)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(40)]
    public string Phone { get; set; } = string.Empty;

    [Required]
    [MaxLength(40)]
    public string IdentificationNo { get; set; } = string.Empty;

    public bool IsLoyaltyMember { get; set; }

    [Range(0, 1000000)]
    public decimal LoyaltyPointsToRedeem { get; set; }

    public DateOnly CheckInDate { get; set; }

    public DateOnly CheckOutDate { get; set; }

    [Range(1, 10)]
    public int Guests { get; set; } = 1;

    public BookingSource Source { get; set; } = BookingSource.Website;

    public int? CategoryId { get; set; }

    public int? RoomId { get; set; }

    [MaxLength(500)]
    public string? Notes { get; set; }
}
