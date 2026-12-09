using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BingoCompany.Infrastructure.Persistence.Migrations;

/// <inheritdoc />
public partial class ExpandNumberRafflePrizesAndTickets : Migration
{
	/// <inheritdoc />
	protected override void Up(MigrationBuilder migrationBuilder)
	{
		migrationBuilder.DropIndex(
			name: "IX_RaffleTickets_RaffleId_AccountId",
			schema: "bingo",
			table: "RaffleTickets");

		migrationBuilder.AlterColumn<Guid>(
			name: "AccountId",
			schema: "bingo",
			table: "RaffleTickets",
			type: "uuid",
			nullable: true,
			oldClrType: typeof(Guid),
			oldType: "uuid");

		migrationBuilder.AddColumn<Guid>(
			name: "IssueRequestId",
			schema: "bingo",
			table: "RaffleTickets",
			type: "uuid",
			nullable: false,
			defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

		migrationBuilder.AddColumn<Guid>(
			name: "ParticipantId",
			schema: "bingo",
			table: "RaffleTickets",
			type: "uuid",
			nullable: false,
			defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

		migrationBuilder.AddColumn<string>(
			name: "PrizeImageDataUrl",
			schema: "bingo",
			table: "RaffleExtractions",
			type: "text",
			nullable: true);

		migrationBuilder.AddColumn<int>(name: "ConfigurationRevision", schema: "bingo", table: "NumberRaffles", type: "integer", nullable: false, defaultValue: 0);

		migrationBuilder.AddColumn<bool>(
			name: "AllowRepeatWinners",
			schema: "bingo",
			table: "NumberRaffles",
			type: "boolean",
			nullable: false,
			defaultValue: false);

		migrationBuilder.AddColumn<int>(
			name: "NumbersPerParticipant",
			schema: "bingo",
			table: "NumberRaffles",
			type: "integer",
			nullable: false,
			defaultValue: 1);

		migrationBuilder.CreateTable(
			name: "RafflePrizes",
			schema: "bingo",
			columns: table => new
			{
				Id = table.Column<Guid>(type: "uuid", nullable: false),
				RaffleId = table.Column<Guid>(type: "uuid", nullable: false),
				Position = table.Column<int>(type: "integer", nullable: false),
				Name = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
				ImageDataUrl = table.Column<string>(type: "text", nullable: true)
			},
			constraints: table =>
			{
				table.PrimaryKey("PK_RafflePrizes", x => x.Id);
				table.ForeignKey(
					name: "FK_RafflePrizes_NumberRaffles_RaffleId",
					column: x => x.RaffleId,
					principalSchema: "bingo",
					principalTable: "NumberRaffles",
					principalColumn: "Id",
					onDelete: ReferentialAction.Cascade);
			});

		migrationBuilder.Sql("""
                WITH identities AS MATERIALIZED (
                    SELECT "RaffleId", "AccountId", gen_random_uuid() AS participant_id
                    FROM (SELECT DISTINCT "RaffleId", "AccountId" FROM bingo."RaffleTickets") AS accounts
                )
                UPDATE bingo."RaffleTickets" AS ticket
                SET "ParticipantId" = identities.participant_id, "IssueRequestId" = ticket."Id"
                FROM identities
                WHERE ticket."RaffleId" = identities."RaffleId" AND ticket."AccountId" = identities."AccountId";

                INSERT INTO bingo."RafflePrizes" ("Id", "RaffleId", "Position", "Name", "ImageDataUrl")
                SELECT gen_random_uuid(), raffle."Id", prize.ordinality::integer, prize.name, NULL
                FROM bingo."NumberRaffles" AS raffle
                CROSS JOIN LATERAL unnest(raffle."Prizes") WITH ORDINALITY AS prize(name, ordinality);
                """);

		migrationBuilder.CreateIndex(
			name: "IX_RaffleTickets_RaffleId_AccountId",
			schema: "bingo",
			table: "RaffleTickets",
			columns: new[] { "RaffleId", "AccountId" });

		migrationBuilder.CreateIndex(
			name: "IX_RaffleTickets_RaffleId_IssueRequestId",
			schema: "bingo",
			table: "RaffleTickets",
			columns: new[] { "RaffleId", "IssueRequestId" });

		migrationBuilder.CreateIndex(
			name: "IX_RaffleTickets_RaffleId_ParticipantId",
			schema: "bingo",
			table: "RaffleTickets",
			columns: new[] { "RaffleId", "ParticipantId" });

		migrationBuilder.CreateIndex(
			name: "IX_RafflePrizes_RaffleId_Position",
			schema: "bingo",
			table: "RafflePrizes",
			columns: new[] { "RaffleId", "Position" },
			unique: true);
	}

	/// <inheritdoc />
	protected override void Down(MigrationBuilder migrationBuilder)
	{
		migrationBuilder.DropTable(
			name: "RafflePrizes",
			schema: "bingo");

		migrationBuilder.DropIndex(
			name: "IX_RaffleTickets_RaffleId_AccountId",
			schema: "bingo",
			table: "RaffleTickets");

		migrationBuilder.DropIndex(
			name: "IX_RaffleTickets_RaffleId_IssueRequestId",
			schema: "bingo",
			table: "RaffleTickets");

		migrationBuilder.DropIndex(
			name: "IX_RaffleTickets_RaffleId_ParticipantId",
			schema: "bingo",
			table: "RaffleTickets");

		migrationBuilder.DropColumn(
			name: "IssueRequestId",
			schema: "bingo",
			table: "RaffleTickets");

		migrationBuilder.DropColumn(
			name: "ParticipantId",
			schema: "bingo",
			table: "RaffleTickets");

		migrationBuilder.DropColumn(
			name: "PrizeImageDataUrl",
			schema: "bingo",
			table: "RaffleExtractions");

		migrationBuilder.DropColumn(name: "ConfigurationRevision", schema: "bingo", table: "NumberRaffles");

		migrationBuilder.DropColumn(
			name: "AllowRepeatWinners",
			schema: "bingo",
			table: "NumberRaffles");

		migrationBuilder.DropColumn(
			name: "NumbersPerParticipant",
			schema: "bingo",
			table: "NumberRaffles");

		migrationBuilder.AlterColumn<Guid>(
			name: "AccountId",
			schema: "bingo",
			table: "RaffleTickets",
			type: "uuid",
			nullable: false,
			defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
			oldClrType: typeof(Guid),
			oldType: "uuid",
			oldNullable: true);

		migrationBuilder.CreateIndex(
			name: "IX_RaffleTickets_RaffleId_AccountId",
			schema: "bingo",
			table: "RaffleTickets",
			columns: new[] { "RaffleId", "AccountId" },
			unique: true);
	}
}
