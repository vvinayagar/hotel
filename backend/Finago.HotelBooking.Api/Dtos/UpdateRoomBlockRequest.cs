using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Dtos;

public sealed class UpdateRoomBlockRequest
{
    public bool IsBlocked { get; set; }

    [MaxLength(200)]
    public string? Reason { get; set; }
}
