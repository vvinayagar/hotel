using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Finago.HotelBooking.Api.Migrations
{
    /// <inheritdoc />
    public partial class LoyaltyMembershipByIdentification : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Customers_IdentificationNo",
                table: "Customers");

            migrationBuilder.AddColumn<bool>(
                name: "IsMembershipApprovalPending",
                table: "Customers",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "MembershipApprovedAtUtc",
                table: "Customers",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "MembershipFeePaid",
                table: "Customers",
                type: "decimal(10,2)",
                precision: 10,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.UpdateData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "IsMembershipApprovalPending", "MembershipApprovedAtUtc", "MembershipFeePaid" },
                values: new object[] { false, new DateTime(2025, 6, 1, 10, 0, 0, 0, DateTimeKind.Utc), 100m });

            migrationBuilder.UpdateData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "IsMembershipApprovalPending", "MembershipApprovedAtUtc", "MembershipFeePaid" },
                values: new object[] { true, null, 0m });

            migrationBuilder.UpdateData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "IsMembershipApprovalPending", "MembershipApprovedAtUtc", "MembershipFeePaid" },
                values: new object[] { false, new DateTime(2025, 8, 18, 9, 30, 0, 0, DateTimeKind.Utc), 100m });

            migrationBuilder.CreateIndex(
                name: "IX_Customers_IdentificationNo",
                table: "Customers",
                column: "IdentificationNo",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Customers_IdentificationNo",
                table: "Customers");

            migrationBuilder.DropColumn(
                name: "IsMembershipApprovalPending",
                table: "Customers");

            migrationBuilder.DropColumn(
                name: "MembershipApprovedAtUtc",
                table: "Customers");

            migrationBuilder.DropColumn(
                name: "MembershipFeePaid",
                table: "Customers");

            migrationBuilder.CreateIndex(
                name: "IX_Customers_IdentificationNo",
                table: "Customers",
                column: "IdentificationNo");
        }
    }
}
