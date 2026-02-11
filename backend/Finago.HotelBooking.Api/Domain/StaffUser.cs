using System.ComponentModel.DataAnnotations;

namespace Finago.HotelBooking.Api.Domain;

public sealed class StaffUser
{
    public int Id { get; set; }

    [MaxLength(60)]
    public string Username { get; set; } = string.Empty;

    [MaxLength(120)]
    public string Password { get; set; } = string.Empty;

    public UserRole Role { get; set; } = UserRole.Staff;

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
