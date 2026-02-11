using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Finago.HotelBooking.Api.Migrations
{
    /// <inheritdoc />
    public partial class LoyaltyPointsRedemptionAndFeeUpdate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<decimal>(
                name: "LoyaltyPoints",
                table: "Customers",
                type: "decimal(10,2)",
                precision: 10,
                scale: 2,
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<decimal>(
                name: "LoyaltyPointsEarned",
                table: "Bookings",
                type: "decimal(10,2)",
                precision: 10,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "LoyaltyPointsRedeemed",
                table: "Bookings",
                type: "decimal(10,2)",
                precision: 10,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "LoyaltyPointsEarned", "LoyaltyPointsRedeemed" },
                values: new object[] { 405m, 0m });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "LoyaltyPointsEarned", "LoyaltyPointsRedeemed" },
                values: new object[] { 0m, 0m });

            migrationBuilder.UpdateData(
                table: "Bookings",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "LoyaltyPointsEarned", "LoyaltyPointsRedeemed" },
                values: new object[] { 0m, 0m });

            migrationBuilder.UpdateData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "IdentificationNo", "LoyaltyPoints", "MembershipFeePaid", "Phone" },
                values: new object[] { "890912053221", 320m, 20m, "+60122125994" });

            migrationBuilder.UpdateData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "IdentificationNo", "LoyaltyPoints", "Phone" },
                values: new object[] { "890912053222", 0m, "+60122125995" });

            migrationBuilder.UpdateData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "IdentificationNo", "LoyaltyPoints", "MembershipFeePaid" },
                values: new object[] { "900912053221", 180m, 20m });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "LoyaltyPointsEarned",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "LoyaltyPointsRedeemed",
                table: "Bookings");

            migrationBuilder.AlterColumn<int>(
                name: "LoyaltyPoints",
                table: "Customers",
                type: "int",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(10,2)",
                oldPrecision: 10,
                oldScale: 2);

            migrationBuilder.UpdateData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "IdentificationNo", "LoyaltyPoints", "MembershipFeePaid", "Phone" },
                values: new object[] { "ID-AJ-1001", 320, 100m, "+1-202-555-0114" });

            migrationBuilder.UpdateData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "IdentificationNo", "LoyaltyPoints", "Phone" },
                values: new object[] { "ID-MG-1002", 0, "+1-202-555-0183" });

            migrationBuilder.UpdateData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "IdentificationNo", "LoyaltyPoints", "MembershipFeePaid" },
                values: new object[] { "ID-NW-1003", 180, 100m });
        }
    }
}
