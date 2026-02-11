namespace Finago.HotelBooking.Api.Domain;

public enum AuditEventType
{
    BookingCreated = 0,
    BookingCancelled = 1,
    DamageReported = 2,
    CheckIn = 3,
    CheckOut = 4,
    Note = 5,
    RoomBlocked = 6,
    RoomUnblocked = 7,
    PaymentRecorded = 8
}
