using Finago.HotelBooking.Api.Data.Seed;
using Finago.HotelBooking.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace Finago.HotelBooking.Api.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<RoomCategory> RoomCategories => Set<RoomCategory>();
    public DbSet<Room> Rooms => Set<Room>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<RoomAuditLog> RoomAuditLogs => Set<RoomAuditLog>();
    public DbSet<StaffUser> StaffUsers => Set<StaffUser>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Room>()
            .HasIndex(room => room.Number)
            .IsUnique();

        modelBuilder.Entity<Customer>()
            .HasIndex(customer => customer.Email)
            .IsUnique();

        modelBuilder.Entity<Customer>()
            .HasIndex(customer => customer.IdentificationNo)
            .IsUnique();

        modelBuilder.Entity<Customer>()
            .Property(customer => customer.MembershipFeePaid)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Customer>()
            .Property(customer => customer.LoyaltyPoints)
            .HasPrecision(10, 2);

        modelBuilder.Entity<StaffUser>()
            .HasIndex(user => user.Username)
            .IsUnique();

        modelBuilder.Entity<RoomCategory>()
            .Property(category => category.BaseRatePerNight)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Room>()
            .Property(room => room.PricePerNight)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Room>()
            .Property(room => room.DiscountPercent)
            .HasPrecision(5, 2);

        modelBuilder.Entity<Booking>()
            .Property(booking => booking.TotalAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Booking>()
            .Property(booking => booking.AmountPaid)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Booking>()
            .Property(booking => booking.LoyaltyPointsRedeemed)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Booking>()
            .Property(booking => booking.LoyaltyPointsEarned)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Booking>()
            .HasOne(booking => booking.Room)
            .WithMany(room => room.Bookings)
            .HasForeignKey(booking => booking.RoomId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Booking>()
            .HasOne(booking => booking.Customer)
            .WithMany(customer => customer.Bookings)
            .HasForeignKey(booking => booking.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<RoomAuditLog>()
            .HasOne(log => log.Room)
            .WithMany(room => room.AuditLogs)
            .HasForeignKey(log => log.RoomId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<RoomAuditLog>()
            .HasOne(log => log.Booking)
            .WithMany(booking => booking.AuditLogs)
            .HasForeignKey(log => log.BookingId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.ApplyHotelSeedData();
    }
}
