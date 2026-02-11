namespace Finago.HotelBooking.Api.Services.Exceptions;

public sealed class BookingConflictException(string message) : Exception(message)
{
}
