using Finago.HotelBooking.Api.Dtos;

namespace Finago.HotelBooking.Api.Services;

public interface IBookingService
{
    Task<IReadOnlyList<RoomAvailabilityDto>> GetAvailabilityAsync(
        DateOnly checkInDate,
        DateOnly checkOutDate,
        int? categoryId,
        CancellationToken cancellationToken = default);

    Task<BookingDetailsDto> CreateBookingAsync(
        CreateBookingRequest request,
        CancellationToken cancellationToken = default);

    Task<BookingDetailsDto?> CancelBookingAsync(
        int bookingId,
        string? reason,
        CancellationToken cancellationToken = default);

    Task<BookingDetailsDto?> RecordPaymentAsync(
        int bookingId,
        decimal amountPaid,
        decimal loyaltyPointsToRedeem,
        string? paymentReference,
        CancellationToken cancellationToken = default);
}
