using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Finago.HotelBooking.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddRolePaymentAndStaffUsers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "BlockReason",
                table: "Rooms",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "DiscountPercent",
                table: "Rooms",
                type: "decimal(5,2)",
                precision: 5,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<bool>(
                name: "IsBlocked",
                table: "Rooms",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<decimal>(
                name: "PricePerNight",
                table: "Rooms",
                type: "decimal(10,2)",
                precision: 10,
                scale: 2,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "IdentificationNo",
                table: "Customers",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<decimal>(
                name: "AmountPaid",
                table: "Bookings",
                type: "decimal(10,2)",
                precision: 10,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<string>(
                name: "PaymentReference",
                table: "Bookings",
                type: "nvarchar(120)",
                maxLength: 120,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "PaymentStatus",
                table: "Bookings",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<DateTime>(
                name: "PaymentUpdatedAtUtc",
                table: "Bookings",
                type: "datetime2",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "StaffUsers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Username = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    Password = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Role = table.Column<int>(type: "int", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StaffUsers", x => x.Id);
                });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "AmountPaid", "PaymentReference", "PaymentStatus", "PaymentUpdatedAtUtc" },
                values: new object[] { 405m, "PAY-1001", 2, new DateTime(2026, 2, 5, 8, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "AmountPaid", "PaymentReference", "PaymentStatus", "PaymentUpdatedAtUtc" },
                values: new object[] { 100m, "PAY-1002", 1, new DateTime(2026, 2, 10, 12, 15, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "AmountPaid", "PaymentReference", "PaymentStatus", "PaymentUpdatedAtUtc" },
                values: new object[] { 0m, null, 0, null });

            migrationBuilder.UpdateData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: 1,
                column: "IdentificationNo",
                value: "ID-AJ-1001");

            migrationBuilder.UpdateData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: 2,
                column: "IdentificationNo",
                value: "ID-MG-1002");

            migrationBuilder.UpdateData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: 3,
                column: "IdentificationNo",
                value: "ID-NW-1003");

            migrationBuilder.UpdateData(
                table: "RoomAuditLogs",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "BookingId", "CustomerId", "Details", "EventType", "OccurredAtUtc", "RoomId" },
                values: new object[] { 1, 1, "Payment recorded: 405.00 (PAY-1001).", 8, new DateTime(2026, 2, 5, 8, 0, 0, 0, DateTimeKind.Utc), 4 });

            migrationBuilder.UpdateData(
                table: "RoomAuditLogs",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "BookingId", "CustomerId", "Details", "OccurredAtUtc", "RoomId" },
                values: new object[] { 2, 2, "Booking created by phone call.", new DateTime(2026, 2, 9, 14, 15, 0, 0, DateTimeKind.Utc), 1 });

            migrationBuilder.UpdateData(
                table: "RoomAuditLogs",
                keyColumn: "Id",
                keyValue: 4,
                columns: new[] { "Details", "EventType", "OccurredAtUtc" },
                values: new object[] { "Booking created through third-party service.", 0, new DateTime(2026, 1, 22, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.InsertData(
                table: "RoomAuditLogs",
                columns: new[] { "Id", "BookingId", "CustomerId", "Details", "EventType", "OccurredAtUtc", "RoomId" },
                values: new object[,]
                {
                    { 5, 3, 3, "Booking cancelled: travel change.", 1, new DateTime(2026, 1, 24, 8, 30, 0, 0, DateTimeKind.Utc), 8 },
                    { 6, null, null, "Room blocked for maintenance.", 6, new DateTime(2026, 2, 1, 8, 0, 0, 0, DateTimeKind.Utc), 9 }
                });

            migrationBuilder.UpdateData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "BlockReason", "DiscountPercent", "IsBlocked", "PricePerNight" },
                values: new object[] { null, 0m, false, null });

            migrationBuilder.UpdateData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "BlockReason", "DiscountPercent", "IsBlocked", "PricePerNight" },
                values: new object[] { null, 0m, false, null });

            migrationBuilder.UpdateData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "BlockReason", "DiscountPercent", "IsBlocked", "PricePerNight" },
                values: new object[] { null, 5m, false, 105m });

            migrationBuilder.UpdateData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 4,
                columns: new[] { "BlockReason", "DiscountPercent", "IsBlocked", "PricePerNight" },
                values: new object[] { null, 0m, false, null });

            migrationBuilder.UpdateData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 5,
                columns: new[] { "BlockReason", "DiscountPercent", "IsBlocked", "PricePerNight" },
                values: new object[] { null, 10m, false, 150m });

            migrationBuilder.UpdateData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 6,
                columns: new[] { "BlockReason", "DiscountPercent", "IsBlocked", "PricePerNight" },
                values: new object[] { null, 0m, false, null });

            migrationBuilder.UpdateData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 7,
                columns: new[] { "BlockReason", "DiscountPercent", "IsBlocked", "PricePerNight" },
                values: new object[] { null, 0m, false, null });

            migrationBuilder.UpdateData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 8,
                columns: new[] { "BlockReason", "DiscountPercent", "IsBlocked", "PricePerNight" },
                values: new object[] { null, 0m, false, 240m });

            migrationBuilder.UpdateData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 9,
                columns: new[] { "BlockReason", "DiscountPercent", "IsBlocked", "PricePerNight" },
                values: new object[] { "Under maintenance", 0m, true, null });

            migrationBuilder.InsertData(
                table: "StaffUsers",
                columns: new[] { "Id", "CreatedAtUtc", "IsActive", "Password", "Role", "Username" },
                values: new object[,]
                {
                    { 1, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), true, "staff123", 0, "staff" },
                    { 2, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), true, "admin123", 1, "admin" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Customers_IdentificationNo",
                table: "Customers",
                column: "IdentificationNo");

            migrationBuilder.CreateIndex(
                name: "IX_StaffUsers_Username",
                table: "StaffUsers",
                column: "Username",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "StaffUsers");

            migrationBuilder.DropIndex(
                name: "IX_Customers_IdentificationNo",
                table: "Customers");

            migrationBuilder.DeleteData(
                table: "RoomAuditLogs",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DeleteData(
                table: "RoomAuditLogs",
                keyColumn: "Id",
                keyValue: 6);

            migrationBuilder.DropColumn(
                name: "BlockReason",
                table: "Rooms");

            migrationBuilder.DropColumn(
                name: "DiscountPercent",
                table: "Rooms");

            migrationBuilder.DropColumn(
                name: "IsBlocked",
                table: "Rooms");

            migrationBuilder.DropColumn(
                name: "PricePerNight",
                table: "Rooms");

            migrationBuilder.DropColumn(
                name: "IdentificationNo",
                table: "Customers");

            migrationBuilder.DropColumn(
                name: "AmountPaid",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "PaymentReference",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "PaymentStatus",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "PaymentUpdatedAtUtc",
                table: "Bookings");

            migrationBuilder.UpdateData(
                table: "RoomAuditLogs",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "BookingId", "CustomerId", "Details", "EventType", "OccurredAtUtc", "RoomId" },
                values: new object[] { 2, 2, "Booking created by phone call.", 0, new DateTime(2026, 2, 9, 14, 15, 0, 0, DateTimeKind.Utc), 1 });

            migrationBuilder.UpdateData(
                table: "RoomAuditLogs",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "BookingId", "CustomerId", "Details", "OccurredAtUtc", "RoomId" },
                values: new object[] { 3, 3, "Booking created through third-party service.", new DateTime(2026, 1, 22, 10, 0, 0, 0, DateTimeKind.Utc), 8 });

            migrationBuilder.UpdateData(
                table: "RoomAuditLogs",
                keyColumn: "Id",
                keyValue: 4,
                columns: new[] { "Details", "EventType", "OccurredAtUtc" },
                values: new object[] { "Booking cancelled: travel change.", 1, new DateTime(2026, 1, 24, 8, 30, 0, 0, DateTimeKind.Utc) });
        }
    }
}
