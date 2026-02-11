using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Dtos;

public sealed class CancelBookingRequest
{
    [MaxLength(300)]
    public string? Reason { get; set; }
}
