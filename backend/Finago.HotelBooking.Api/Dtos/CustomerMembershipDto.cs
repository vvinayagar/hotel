namespace Finago.HotelBooking.Api.Dtos;

public sealed record CustomerMembershipDto(
    int CustomerId,
    string FullName,
    string Email,
    string Phone,
    string IdentificationNo,
    bool IsLoyaltyMember,
    bool IsMembershipApprovalPending,
    decimal MembershipFeePaid,
    DateTime? MembershipApprovedAtUtc
);
