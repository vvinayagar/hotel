using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Finago.HotelBooking.Api.Configuration;
using Finago.HotelBooking.Api.Data;
using Finago.HotelBooking.Api.Domain;
using Finago.HotelBooking.Api.Dtos;
using Finago.HotelBooking.Api.Services.Exceptions;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.Extensions.Options;

namespace Finago.HotelBooking.Api.Services;

public sealed class StaffAuthService(IOptions<StaffAuthOptions> options, AppDbContext dbContext) : IStaffAuthService
{
    private readonly StaffAuthOptions _options = options.Value;

    public async Task<StaffLoginResponse?> LoginAsync(string username, string password, CancellationToken cancellationToken = default)
    {
        var normalizedUsername = username.Trim().ToLowerInvariant();
        var user = await dbContext.StaffUsers
            .AsNoTracking()
            .SingleOrDefaultAsync(
                staffUser => staffUser.Username.ToLower() == normalizedUsername,
                cancellationToken);

        if (user is null || !user.IsActive || !string.Equals(user.Password, password, StringComparison.Ordinal))
        {
            return null;
        }

        var expiresAtUtc = DateTime.UtcNow.AddMinutes(_options.TokenExpirationMinutes);
        var role = user.Role.ToString();
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Username),
            new(ClaimTypes.Name, user.Username),
            new(ClaimTypes.Role, role),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var signingCredentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.JwtKey)),
            SecurityAlgorithms.HmacSha256);

        var securityToken = new JwtSecurityToken(
            issuer: _options.Issuer,
            audience: _options.Audience,
            claims: claims,
            expires: expiresAtUtc,
            signingCredentials: signingCredentials);

        var accessToken = new JwtSecurityTokenHandler().WriteToken(securityToken);

        return new StaffLoginResponse(accessToken, "Bearer", expiresAtUtc, user.Username, role);
    }

    public async Task<IReadOnlyList<StaffUserDto>> GetStaffUsersAsync(CancellationToken cancellationToken = default)
    {
        return await dbContext.StaffUsers
            .AsNoTracking()
            .OrderBy(user => user.Username)
            .Select(user => new StaffUserDto(
                user.Id,
                user.Username,
                user.Role.ToString(),
                user.IsActive,
                user.CreatedAtUtc))
            .ToListAsync(cancellationToken);
    }

    public async Task<StaffUserDto> CreateStaffUserAsync(
        CreateStaffUserRequest request,
        CancellationToken cancellationToken = default)
    {
        var username = request.Username.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(request.Password))
        {
            throw new BookingValidationException("Username and password are required.");
        }

        var exists = await dbContext.StaffUsers
            .AnyAsync(user => user.Username.ToLower() == username, cancellationToken);
        if (exists)
        {
            throw new BookingValidationException("A staff user with this username already exists.");
        }

        var staffUser = new StaffUser
        {
            Username = username,
            Password = request.Password.Trim(),
            Role = UserRole.Staff,
            IsActive = request.IsActive,
            CreatedAtUtc = DateTime.UtcNow
        };

        dbContext.StaffUsers.Add(staffUser);
        await dbContext.SaveChangesAsync(cancellationToken);

        return new StaffUserDto(
            staffUser.Id,
            staffUser.Username,
            staffUser.Role.ToString(),
            staffUser.IsActive,
            staffUser.CreatedAtUtc);
    }
}
