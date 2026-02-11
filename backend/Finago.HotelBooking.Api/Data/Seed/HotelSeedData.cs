using Finago.HotelBooking.Api.Domain;

namespace Finago.HotelBooking.Api.Data.Seed;

public static class HotelSeedData
{
    public static IReadOnlyList<StaffUserSeed> StaffUsers { get; } =
    [
        new(1, "staff", "staff123", UserRole.Staff, true, new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)),
        new(2, "admin", "admin123", UserRole.Admin, true, new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc))
    ];

    public static IReadOnlyList<RoomCategorySeed> RoomCategories { get; } =
    [
        new(1, "Single Room", "Perfect for solo travelers.", 95m, 1),
        new(2, "Double Room", "Comfortable room for two guests.", 135m, 2),
        new(3, "Family Suite", "Spacious suite with separate sleeping area.", 220m, 4)
    ];

    public static IReadOnlyList<RoomSeed> Rooms { get; } =
    [
        new(1, "101", 1, null, 0m, false, null, 1),
        new(2, "102", 1, null, 0m, false, null, 1),
        new(3, "103", 1, 105m, 5m, false, null, 1),
        new(4, "201", 2, null, 0m, false, null, 2),
        new(5, "202", 2, 150m, 10m, false, null, 2),
        new(6, "203", 2, null, 0m, false, null, 2),
        new(7, "301", 3, null, 0m, false, null, 3),
        new(8, "302", 3, 240m, 0m, false, null, 3),
        new(9, "303", 3, null, 0m, true, "Under maintenance", 3)
    ];

    public static IReadOnlyList<CustomerSeed> Customers { get; } =
    [
        new(
            1,
            "Alex Johnson",
            "alex.johnson@example.com",
            "+60122125994",
            "890912053221",
            true,
            false,
            20m,
            new DateTime(2025, 6, 1, 10, 0, 0, DateTimeKind.Utc),
            320m),
        new(
            2,
            "Maria Garcia",
            "maria.garcia@example.com",
            "+60122125995",
            "890912053222",
            false,
            true,
            0m,
            null,
            0m),
        new(
            3,
            "Noah Williams",
            "noah.williams@example.com",
            "+1-202-555-0150",
            "900912053221",
            true,
            false,
            20m,
            new DateTime(2025, 8, 18, 9, 30, 0, DateTimeKind.Utc),
            180m)
    ];

    public static IReadOnlyList<BookingSeed> Bookings { get; } =
    [
        new(
            1,
            4,
            1,
            new DateOnly(2026, 2, 10),
            new DateOnly(2026, 2, 13),
            2,
            BookingSource.Website,
            BookingStatus.Confirmed,
            405m,
            0m,
            405m,
            PaymentStatus.Paid,
            405m,
            "PAY-1001",
            new DateTime(2026, 2, 5, 8, 0, 0, DateTimeKind.Utc),
            "Late check-in requested.",
            new DateTime(2026, 2, 4, 9, 30, 0, DateTimeKind.Utc),
            null),
        new(
            2,
            1,
            2,
            new DateOnly(2026, 2, 12),
            new DateOnly(2026, 2, 15),
            1,
            BookingSource.Phone,
            BookingStatus.Confirmed,
            285m,
            0m,
            0m,
            PaymentStatus.PartiallyPaid,
            100m,
            "PAY-1002",
            new DateTime(2026, 2, 10, 12, 15, 0, DateTimeKind.Utc),
            "Quiet room preferred.",
            new DateTime(2026, 2, 9, 14, 15, 0, DateTimeKind.Utc),
            null),
        new(
            3,
            8,
            3,
            new DateOnly(2026, 2, 3),
            new DateOnly(2026, 2, 6),
            3,
            BookingSource.ThirdParty,
            BookingStatus.Cancelled,
            660m,
            0m,
            0m,
            PaymentStatus.Pending,
            0m,
            null,
            null,
            "Cancelled due to travel change.",
            new DateTime(2026, 1, 22, 10, 0, 0, DateTimeKind.Utc),
            new DateTime(2026, 1, 24, 8, 30, 0, DateTimeKind.Utc))
    ];

    public static IReadOnlyList<RoomAuditLogSeed> RoomAuditLogs { get; } =
    [
        new(
            1,
            4,
            1,
            1,
            AuditEventType.BookingCreated,
            "Booking created from website.",
            new DateTime(2026, 2, 4, 9, 30, 0, DateTimeKind.Utc)),
        new(
            2,
            4,
            1,
            1,
            AuditEventType.PaymentRecorded,
            "Payment recorded: 405.00 (PAY-1001).",
            new DateTime(2026, 2, 5, 8, 0, 0, DateTimeKind.Utc)),
        new(
            3,
            1,
            2,
            2,
            AuditEventType.BookingCreated,
            "Booking created by phone call.",
            new DateTime(2026, 2, 9, 14, 15, 0, DateTimeKind.Utc)),
        new(
            4,
            8,
            3,
            3,
            AuditEventType.BookingCreated,
            "Booking created through third-party service.",
            new DateTime(2026, 1, 22, 10, 0, 0, DateTimeKind.Utc)),
        new(
            5,
            8,
            3,
            3,
            AuditEventType.BookingCancelled,
            "Booking cancelled: travel change.",
            new DateTime(2026, 1, 24, 8, 30, 0, DateTimeKind.Utc)),
        new(
            6,
            9,
            null,
            null,
            AuditEventType.RoomBlocked,
            "Room blocked for maintenance.",
            new DateTime(2026, 2, 1, 8, 0, 0, DateTimeKind.Utc))
    ];
}

public sealed record StaffUserSeed(
    int Id,
    string Username,
    string Password,
    UserRole Role,
    bool IsActive,
    DateTime CreatedAtUtc);

public sealed record RoomCategorySeed(
    int Id,
    string Name,
    string Description,
    decimal BaseRatePerNight,
    int MaxGuests);

public sealed record RoomSeed(
    int Id,
    string Number,
    int Floor,
    decimal? PricePerNight,
    decimal DiscountPercent,
    bool IsBlocked,
    string? BlockReason,
    int RoomCategoryId);

public sealed record CustomerSeed(
    int Id,
    string FullName,
    string Email,
    string Phone,
    string IdentificationNo,
    bool IsLoyaltyMember,
    bool IsMembershipApprovalPending,
    decimal MembershipFeePaid,
    DateTime? MembershipApprovedAtUtc,
    decimal LoyaltyPoints);

public sealed record BookingSeed(
    int Id,
    int RoomId,
    int CustomerId,
    DateOnly CheckInDate,
    DateOnly CheckOutDate,
    int Guests,
    BookingSource Source,
    BookingStatus Status,
    decimal TotalAmount,
    decimal LoyaltyPointsRedeemed,
    decimal LoyaltyPointsEarned,
    PaymentStatus PaymentStatus,
    decimal AmountPaid,
    string? PaymentReference,
    DateTime? PaymentUpdatedAtUtc,
    string? Notes,
    DateTime CreatedAtUtc,
    DateTime? CancelledAtUtc);

public sealed record RoomAuditLogSeed(
    int Id,
    int RoomId,
    int? BookingId,
    int? CustomerId,
    AuditEventType EventType,
    string Details,
    DateTime OccurredAtUtc);
