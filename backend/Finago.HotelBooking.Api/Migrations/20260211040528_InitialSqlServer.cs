using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Finago.HotelBooking.Api.Migrations
{
    /// <inheritdoc />
    public partial class InitialSqlServer : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Customers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FullName = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    Phone = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    IsLoyaltyMember = table.Column<bool>(type: "bit", nullable: false),
                    LoyaltyPoints = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Customers", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "RoomCategories",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    BaseRatePerNight = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false),
                    MaxGuests = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RoomCategories", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Rooms",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Number = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Floor = table.Column<int>(type: "int", nullable: false),
                    RoomCategoryId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Rooms", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Rooms_RoomCategories_RoomCategoryId",
                        column: x => x.RoomCategoryId,
                        principalTable: "RoomCategories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Bookings",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RoomId = table.Column<int>(type: "int", nullable: false),
                    CustomerId = table.Column<int>(type: "int", nullable: false),
                    CheckInDate = table.Column<DateOnly>(type: "date", nullable: false),
                    CheckOutDate = table.Column<DateOnly>(type: "date", nullable: false),
                    Guests = table.Column<int>(type: "int", nullable: false),
                    Source = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    TotalAmount = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CancelledAtUtc = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Bookings", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Bookings_Customers_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "Customers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Bookings_Rooms_RoomId",
                        column: x => x.RoomId,
                        principalTable: "Rooms",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "RoomAuditLogs",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RoomId = table.Column<int>(type: "int", nullable: false),
                    BookingId = table.Column<int>(type: "int", nullable: true),
                    CustomerId = table.Column<int>(type: "int", nullable: true),
                    EventType = table.Column<int>(type: "int", nullable: false),
                    Details = table.Column<string>(type: "nvarchar(600)", maxLength: 600, nullable: false),
                    OccurredAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RoomAuditLogs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RoomAuditLogs_Bookings_BookingId",
                        column: x => x.BookingId,
                        principalTable: "Bookings",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_RoomAuditLogs_Customers_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "Customers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_RoomAuditLogs_Rooms_RoomId",
                        column: x => x.RoomId,
                        principalTable: "Rooms",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Customers",
                columns: new[] { "Id", "Email", "FullName", "IsLoyaltyMember", "LoyaltyPoints", "Phone" },
                values: new object[,]
                {
                    { 1, "alex.johnson@example.com", "Alex Johnson", true, 320, "+1-202-555-0114" },
                    { 2, "maria.garcia@example.com", "Maria Garcia", false, 0, "+1-202-555-0183" },
                    { 3, "noah.williams@example.com", "Noah Williams", true, 180, "+1-202-555-0150" }
                });

            migrationBuilder.InsertData(
                table: "RoomCategories",
                columns: new[] { "Id", "BaseRatePerNight", "Description", "MaxGuests", "Name" },
                values: new object[,]
                {
                    { 1, 95m, "Perfect for solo travelers.", 1, "Single Room" },
                    { 2, 135m, "Comfortable room for two guests.", 2, "Double Room" },
                    { 3, 220m, "Spacious suite with separate sleeping area.", 4, "Family Suite" }
                });

            migrationBuilder.InsertData(
                table: "Rooms",
                columns: new[] { "Id", "Floor", "Number", "RoomCategoryId" },
                values: new object[,]
                {
                    { 1, 1, "101", 1 },
                    { 2, 1, "102", 1 },
                    { 3, 1, "103", 1 },
                    { 4, 2, "201", 2 },
                    { 5, 2, "202", 2 },
                    { 6, 2, "203", 2 },
                    { 7, 3, "301", 3 },
                    { 8, 3, "302", 3 },
                    { 9, 3, "303", 3 }
                });

            migrationBuilder.InsertData(
                table: "Bookings",
                columns: new[] { "Id", "CancelledAtUtc", "CheckInDate", "CheckOutDate", "CreatedAtUtc", "CustomerId", "Guests", "Notes", "RoomId", "Source", "Status", "TotalAmount" },
                values: new object[,]
                {
                    { 1, null, new DateOnly(2026, 2, 10), new DateOnly(2026, 2, 13), new DateTime(2026, 2, 4, 9, 30, 0, 0, DateTimeKind.Utc), 1, 2, "Late check-in requested.", 4, 0, 0, 405m },
                    { 2, null, new DateOnly(2026, 2, 12), new DateOnly(2026, 2, 15), new DateTime(2026, 2, 9, 14, 15, 0, 0, DateTimeKind.Utc), 2, 1, "Quiet room preferred.", 1, 1, 0, 285m },
                    { 3, new DateTime(2026, 1, 24, 8, 30, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 2, 3), new DateOnly(2026, 2, 6), new DateTime(2026, 1, 22, 10, 0, 0, 0, DateTimeKind.Utc), 3, 3, "Cancelled due to travel change.", 8, 2, 1, 660m }
                });

            migrationBuilder.InsertData(
                table: "RoomAuditLogs",
                columns: new[] { "Id", "BookingId", "CustomerId", "Details", "EventType", "OccurredAtUtc", "RoomId" },
                values: new object[,]
                {
                    { 1, 1, 1, "Booking created from website.", 0, new DateTime(2026, 2, 4, 9, 30, 0, 0, DateTimeKind.Utc), 4 },
                    { 2, 2, 2, "Booking created by phone call.", 0, new DateTime(2026, 2, 9, 14, 15, 0, 0, DateTimeKind.Utc), 1 },
                    { 3, 3, 3, "Booking created through third-party service.", 0, new DateTime(2026, 1, 22, 10, 0, 0, 0, DateTimeKind.Utc), 8 },
                    { 4, 3, 3, "Booking cancelled: travel change.", 1, new DateTime(2026, 1, 24, 8, 30, 0, 0, DateTimeKind.Utc), 8 }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_CustomerId",
                table: "Bookings",
                column: "CustomerId");

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_RoomId",
                table: "Bookings",
                column: "RoomId");

            migrationBuilder.CreateIndex(
                name: "IX_Customers_Email",
                table: "Customers",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RoomAuditLogs_BookingId",
                table: "RoomAuditLogs",
                column: "BookingId");

            migrationBuilder.CreateIndex(
                name: "IX_RoomAuditLogs_CustomerId",
                table: "RoomAuditLogs",
                column: "CustomerId");

            migrationBuilder.CreateIndex(
                name: "IX_RoomAuditLogs_RoomId",
                table: "RoomAuditLogs",
                column: "RoomId");

            migrationBuilder.CreateIndex(
                name: "IX_Rooms_Number",
                table: "Rooms",
                column: "Number",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Rooms_RoomCategoryId",
                table: "Rooms",
                column: "RoomCategoryId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "RoomAuditLogs");

            migrationBuilder.DropTable(
                name: "Bookings");

            migrationBuilder.DropTable(
                name: "Customers");

            migrationBuilder.DropTable(
                name: "Rooms");

            migrationBuilder.DropTable(
                name: "RoomCategories");
        }
    }
}
