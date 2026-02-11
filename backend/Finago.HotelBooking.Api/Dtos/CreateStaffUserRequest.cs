using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Dtos;

public sealed class CreateStaffUserRequest
{
    [Required]
    [MaxLength(60)]
    public string Username { get; set; } = string.Empty;

    [Required]
    [MaxLength(120)]
    public string Password { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;
}
