using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BingoCompany.Infrastructure.Persistence.Migrations;

    /// <inheritdoc />
    public partial class AddNumberRaffles : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "NumberRaffles",
                schema: "bingo",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    CompanyId = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    PublicCode = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    Minimum = table.Column<int>(type: "integer", nullable: false),
                    Maximum = table.Column<int>(type: "integer", nullable: false),
                    Prizes = table.Column<string[]>(type: "text[]", nullable: false),
                    Status = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ClosedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    SnapshotPayload = table.Column<string>(type: "text", nullable: true),
                    SnapshotHash = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    SequenceHash = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    CommitmentPayload = table.Column<string>(type: "text", nullable: true),
                    VerificationSecret = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    DrawSequence = table.Column<int[]>(type: "integer[]", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_NumberRaffles", x => x.Id);
                    table.CheckConstraint("CK_NumberRaffles_Range", "\"Minimum\" >= 1 AND \"Maximum\" >= \"Minimum\" AND \"Maximum\"::bigint - \"Minimum\"::bigint < 10000");
                    table.ForeignKey(
                        name: "FK_NumberRaffles_Companies_CompanyId",
                        column: x => x.CompanyId,
                        principalSchema: "bingo",
                        principalTable: "Companies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "RaffleAuditEntries",
                schema: "bingo",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    RaffleId = table.Column<Guid>(type: "uuid", nullable: false),
                    ActorId = table.Column<Guid>(type: "uuid", nullable: false),
                    Action = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Details = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                    OccurredAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RaffleAuditEntries", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RaffleAuditEntries_NumberRaffles_RaffleId",
                        column: x => x.RaffleId,
                        principalSchema: "bingo",
                        principalTable: "NumberRaffles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "RaffleExtractions",
                schema: "bingo",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    RaffleId = table.Column<Guid>(type: "uuid", nullable: false),
                    RequestId = table.Column<Guid>(type: "uuid", nullable: false),
                    Position = table.Column<int>(type: "integer", nullable: false),
                    Number = table.Column<int>(type: "integer", nullable: false),
                    Prize = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    DrawnAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    RevealedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RaffleExtractions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RaffleExtractions_NumberRaffles_RaffleId",
                        column: x => x.RaffleId,
                        principalSchema: "bingo",
                        principalTable: "NumberRaffles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "RaffleTickets",
                schema: "bingo",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    RaffleId = table.Column<Guid>(type: "uuid", nullable: false),
                    AccountId = table.Column<Guid>(type: "uuid", nullable: false),
                    ParticipantName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Number = table.Column<int>(type: "integer", nullable: false),
                    AssignedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RaffleTickets", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RaffleTickets_NumberRaffles_RaffleId",
                        column: x => x.RaffleId,
                        principalSchema: "bingo",
                        principalTable: "NumberRaffles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_RaffleTickets_ParticipantAccounts_AccountId",
                        column: x => x.AccountId,
                        principalSchema: "bingo",
                        principalTable: "ParticipantAccounts",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_NumberRaffles_CompanyId_CreatedAt",
                schema: "bingo",
                table: "NumberRaffles",
                columns: new[] { "CompanyId", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_NumberRaffles_PublicCode",
                schema: "bingo",
                table: "NumberRaffles",
                column: "PublicCode",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RaffleAuditEntries_RaffleId_OccurredAt_Id",
                schema: "bingo",
                table: "RaffleAuditEntries",
                columns: new[] { "RaffleId", "OccurredAt", "Id" });

            migrationBuilder.CreateIndex(
                name: "IX_RaffleExtractions_RaffleId_Number",
                schema: "bingo",
                table: "RaffleExtractions",
                columns: new[] { "RaffleId", "Number" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RaffleExtractions_RaffleId_Position",
                schema: "bingo",
                table: "RaffleExtractions",
                columns: new[] { "RaffleId", "Position" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RaffleExtractions_RaffleId_RequestId",
                schema: "bingo",
                table: "RaffleExtractions",
                columns: new[] { "RaffleId", "RequestId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RaffleTickets_AccountId",
                schema: "bingo",
                table: "RaffleTickets",
                column: "AccountId");

            migrationBuilder.CreateIndex(
                name: "IX_RaffleTickets_RaffleId_AccountId",
                schema: "bingo",
                table: "RaffleTickets",
                columns: new[] { "RaffleId", "AccountId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RaffleTickets_RaffleId_Number",
                schema: "bingo",
                table: "RaffleTickets",
                columns: new[] { "RaffleId", "Number" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "RaffleAuditEntries",
                schema: "bingo");

            migrationBuilder.DropTable(
                name: "RaffleExtractions",
                schema: "bingo");

            migrationBuilder.DropTable(
                name: "RaffleTickets",
                schema: "bingo");

            migrationBuilder.DropTable(
                name: "NumberRaffles",
                schema: "bingo");
        }
    }
