using Finago.HotelBooking.Api.Data;
using Finago.HotelBooking.Api.Domain;
using Finago.HotelBooking.Api.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Finago.HotelBooking.Api.Controllers;

[ApiController]
[Route("api/customers")]
public sealed class CustomersController(AppDbContext dbContext) : ControllerBase
{
    private const decimal LoyaltyFeeRequired = 20m;

    [Authorize(Roles = "Staff,Admin")]
    [HttpGet("loyalty")]
    public async Task<ActionResult<IReadOnlyList<LoyaltyCustomerDto>>> GetLoyaltyMembers(CancellationToken cancellationToken)
    {
        var members = await dbContext.Customers
            .AsNoTracking()
            .Where(customer => customer.IsLoyaltyMember)
            .OrderByDescending(customer => customer.LoyaltyPoints)
            .ThenBy(customer => customer.FullName)
            .Select(customer => new LoyaltyCustomerDto(
                customer.Id,
                customer.FullName,
                customer.Email,
                customer.Phone,
                customer.IdentificationNo,
                customer.MembershipApprovedAtUtc,
                customer.LoyaltyPoints,
                customer.Bookings.Count(booking => booking.Status == BookingStatus.Confirmed),
                customer.Bookings
                    .Where(booking => booking.Status == BookingStatus.Confirmed)
                    .Sum(booking => (decimal?)booking.TotalAmount) ?? 0m))
            .ToListAsync(cancellationToken);

        return Ok(members);
    }

    [HttpGet("lookup/{identificationNo}")]
    public async Task<ActionResult<CustomerLookupDto>> LookupCustomerByIdentification(
        string identificationNo,
        CancellationToken cancellationToken)
    {
        var normalizedId = identificationNo.Trim();
        if (string.IsNullOrWhiteSpace(normalizedId))
        {
            return BadRequest(new { message = "Identification number is required." });
        }

        var customer = await dbContext.Customers
            .AsNoTracking()
            .SingleOrDefaultAsync(existingCustomer => existingCustomer.IdentificationNo == normalizedId, cancellationToken);

        if (customer is null)
        {
            return NotFound(new { message = "Customer not found for the provided identification number." });
        }

        return Ok(new CustomerLookupDto(
            customer.Id,
            customer.FullName,
            customer.Email,
            customer.Phone,
            customer.IdentificationNo,
            customer.IsLoyaltyMember,
            customer.IsMembershipApprovalPending,
            customer.LoyaltyPoints));
    }

    [Authorize(Roles = "Staff,Admin")]
    [HttpGet("loyalty/requests")]
    [HttpGet("membership/requests")]
    public async Task<ActionResult<IReadOnlyList<CustomerMembershipDto>>> GetLoyaltyRequests(CancellationToken cancellationToken)
    {
        var requests = await dbContext.Customers
            .AsNoTracking()
            .Where(customer => customer.IsMembershipApprovalPending && !customer.IsLoyaltyMember)
            .OrderBy(customer => customer.FullName)
            .Select(customer => new CustomerMembershipDto(
                customer.Id,
                customer.FullName,
                customer.Email,
                customer.Phone,
                customer.IdentificationNo,
                customer.IsLoyaltyMember,
                customer.IsMembershipApprovalPending,
                customer.MembershipFeePaid,
                customer.MembershipApprovedAtUtc))
            .ToListAsync(cancellationToken);

        return Ok(requests);
    }

    [Authorize(Roles = "Staff,Admin")]
    [HttpGet("loyalty/{identificationNo}")]
    [HttpGet("membership/{identificationNo}")]
    public async Task<ActionResult<CustomerMembershipDto>> GetLoyaltyByIdentification(
        string identificationNo,
        CancellationToken cancellationToken)
    {
        var normalizedId = identificationNo.Trim();
        if (string.IsNullOrWhiteSpace(normalizedId))
        {
            return BadRequest(new { message = "Identification number is required." });
        }

        var customer = await dbContext.Customers
            .AsNoTracking()
            .SingleOrDefaultAsync(existingCustomer => existingCustomer.IdentificationNo == normalizedId, cancellationToken);

        if (customer is null)
        {
            return NotFound(new { message = "Customer not found for the provided identification number." });
        }

        return Ok(MapLoyalty(customer));
    }

    [Authorize(Roles = "Staff,Admin")]
    [HttpPost("loyalty/approve")]
    [HttpPost("membership/approve")]
    public async Task<ActionResult<CustomerMembershipDto>> ApproveLoyalty(
        [FromBody] ApproveMembershipRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        var normalizedId = request.IdentificationNo.Trim();
        if (string.IsNullOrWhiteSpace(normalizedId))
        {
            return BadRequest(new { message = "Identification number is required." });
        }

        if (decimal.Round(request.AmountPaid, 2) != LoyaltyFeeRequired)
        {
            return BadRequest(new { message = $"Loyalty approval requires exact payment of {LoyaltyFeeRequired:0.00}." });
        }

        var customer = await dbContext.Customers
            .SingleOrDefaultAsync(existingCustomer => existingCustomer.IdentificationNo == normalizedId, cancellationToken);

        if (customer is null)
        {
            return NotFound(new { message = "Customer not found for the provided identification number." });
        }

        if (customer.IsLoyaltyMember)
        {
            return BadRequest(new { message = "Customer is already an active loyalty member." });
        }

        customer.IsLoyaltyMember = true;
        customer.IsMembershipApprovalPending = false;
        customer.MembershipFeePaid = decimal.Round(customer.MembershipFeePaid + request.AmountPaid, 2);
        customer.MembershipApprovedAtUtc = DateTime.UtcNow;

        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(MapLoyalty(customer));
    }

    private static CustomerMembershipDto MapLoyalty(Customer customer)
    {
        return new CustomerMembershipDto(
            customer.Id,
            customer.FullName,
            customer.Email,
            customer.Phone,
            customer.IdentificationNo,
            customer.IsLoyaltyMember,
            customer.IsMembershipApprovalPending,
            customer.MembershipFeePaid,
            customer.MembershipApprovedAtUtc);
    }
}
