namespace Finago.HotelBooking.Api.Services.Exceptions;

public sealed class BookingValidationException(string message) : Exception(message)
{
}
