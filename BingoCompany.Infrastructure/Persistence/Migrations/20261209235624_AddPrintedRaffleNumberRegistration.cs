using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BingoCompany.Infrastructure.Persistence.Migrations;

	/// <inheritdoc />
	public partial class AddPrintedRaffleNumberRegistration : Migration
	{
		/// <inheritdoc />
		protected override void Up(MigrationBuilder migrationBuilder)
		{
			migrationBuilder.CreateTable(
				name: "RafflePrintedNumbers",
				schema: "bingo",
				columns: table => new
				{
					Id = table.Column<Guid>(type: "uuid", nullable: false),
					RaffleId = table.Column<Guid>(type: "uuid", nullable: false),
					GenerationRequestId = table.Column<Guid>(type: "uuid", nullable: false),
					Number = table.Column<int>(type: "integer", nullable: false),
					Code = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
					GeneratedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
					TicketId = table.Column<Guid>(type: "uuid", nullable: true),
					RegisteredAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
				},
				constraints: table =>
				{
					table.PrimaryKey("PK_RafflePrintedNumbers", x => x.Id);
					table.ForeignKey(
						name: "FK_RafflePrintedNumbers_NumberRaffles_RaffleId",
						column: x => x.RaffleId,
						principalSchema: "bingo",
						principalTable: "NumberRaffles",
						principalColumn: "Id",
						onDelete: ReferentialAction.Cascade);
					table.ForeignKey(
						name: "FK_RafflePrintedNumbers_RaffleTickets_TicketId",
						column: x => x.TicketId,
						principalSchema: "bingo",
						principalTable: "RaffleTickets",
						principalColumn: "Id",
						onDelete: ReferentialAction.Restrict);
				});

			migrationBuilder.Sql("""
            INSERT INTO bingo."RafflePrintedNumbers" ("Id", "RaffleId", "GenerationRequestId", "Number", "Code", "GeneratedAt", "TicketId", "RegisteredAt")
            SELECT "Id", "RaffleId", "IssueRequestId", "Number", upper(replace("Id"::text, '-', '')), "AssignedAt", "Id", "AssignedAt"
            FROM bingo."RaffleTickets" WHERE "AccountId" IS NULL;
            """);

			migrationBuilder.CreateIndex(
				name: "IX_RafflePrintedNumbers_RaffleId_Code",
				schema: "bingo",
				table: "RafflePrintedNumbers",
				columns: new[] { "RaffleId", "Code" },
				unique: true);

			migrationBuilder.CreateIndex(
				name: "IX_RafflePrintedNumbers_RaffleId_GenerationRequestId",
				schema: "bingo",
				table: "RafflePrintedNumbers",
				columns: new[] { "RaffleId", "GenerationRequestId" });

			migrationBuilder.CreateIndex(
				name: "IX_RafflePrintedNumbers_RaffleId_Number",
				schema: "bingo",
				table: "RafflePrintedNumbers",
				columns: new[] { "RaffleId", "Number" },
				unique: true);

			migrationBuilder.CreateIndex(
				name: "IX_RafflePrintedNumbers_TicketId",
				schema: "bingo",
				table: "RafflePrintedNumbers",
				column: "TicketId");
		}

		/// <inheritdoc />
		protected override void Down(MigrationBuilder migrationBuilder)
		{
			migrationBuilder.DropTable(
				name: "RafflePrintedNumbers",
				schema: "bingo");
		}
	}
