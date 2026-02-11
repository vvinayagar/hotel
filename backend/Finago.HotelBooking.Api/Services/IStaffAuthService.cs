using Finago.HotelBooking.Api.Dtos;

namespace Finago.HotelBooking.Api.Services;

public interface IStaffAuthService
{
    Task<StaffLoginResponse?> LoginAsync(string username, string password, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<StaffUserDto>> GetStaffUsersAsync(CancellationToken cancellationToken = default);

    Task<StaffUserDto> CreateStaffUserAsync(CreateStaffUserRequest request, CancellationToken cancellationToken = default);
}
