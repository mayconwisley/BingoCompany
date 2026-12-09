using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BingoCompany.Infrastructure.Persistence.Migrations;

    /// <inheritdoc />
    public partial class OrderNumberRaffleAudit : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "Sequence",
                schema: "bingo",
                table: "RaffleAuditEntries",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "LastAuditSequence",
                schema: "bingo",
                table: "NumberRaffles",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.Sql("""
                WITH ordered_entries AS (
                    SELECT "Id", ROW_NUMBER() OVER (
                        PARTITION BY "RaffleId"
                        ORDER BY "OccurredAt",
                            CASE "Action" WHEN 'Created' THEN 0 WHEN 'Finished' THEN 2 ELSE 1 END,
                            "Id"
                    )::integer AS sequence
                    FROM bingo."RaffleAuditEntries"
                )
                UPDATE bingo."RaffleAuditEntries" AS entry
                SET "Sequence" = ordered_entries.sequence
                FROM ordered_entries
                WHERE entry."Id" = ordered_entries."Id";

                UPDATE bingo."NumberRaffles" AS raffle
                SET "LastAuditSequence" = (
                    SELECT COALESCE(MAX(entry."Sequence"), 0)
                    FROM bingo."RaffleAuditEntries" AS entry
                    WHERE entry."RaffleId" = raffle."Id"
                );
                """);

            migrationBuilder.CreateIndex(
                name: "IX_RaffleAuditEntries_RaffleId_Sequence",
                schema: "bingo",
                table: "RaffleAuditEntries",
                columns: new[] { "RaffleId", "Sequence" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_RaffleAuditEntries_RaffleId_Sequence",
                schema: "bingo",
                table: "RaffleAuditEntries");

            migrationBuilder.DropColumn(
                name: "Sequence",
                schema: "bingo",
                table: "RaffleAuditEntries");

            migrationBuilder.DropColumn(
                name: "LastAuditSequence",
                schema: "bingo",
                table: "NumberRaffles");
        }
    }
