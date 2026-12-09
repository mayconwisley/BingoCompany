using BingoCompany.Domain.Entities;
using BingoCompany.Domain.NumberRaffles;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BingoCompany.Infrastructure.Persistence.Configurations;

public sealed class RaffleTicketConfiguration : IEntityTypeConfiguration<RaffleTicket>
{
	public void Configure(EntityTypeBuilder<RaffleTicket> builder)
	{
		builder.ToTable("RaffleTickets"); builder.HasKey(t => t.Id);
		builder.Property(t => t.Id).ValueGeneratedNever();
		builder.HasIndex(t => new { t.RaffleId, t.Number }).IsUnique();
		builder.HasIndex(t => new { t.RaffleId, t.AccountId }).IsUnique();
		builder.Property(t => t.ParticipantName).HasMaxLength(200);
		builder.HasOne<ParticipantAccount>().WithMany().HasForeignKey(t => t.AccountId).OnDelete(DeleteBehavior.Restrict);
	}
}
