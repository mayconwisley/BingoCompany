using BingoCompany.Domain.NumberRaffles;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BingoCompany.Infrastructure.Persistence.Configurations;

public sealed class RaffleAuditEntryConfiguration : IEntityTypeConfiguration<RaffleAuditEntry>
{
	public void Configure(EntityTypeBuilder<RaffleAuditEntry> builder)
	{
		builder.ToTable("RaffleAuditEntries"); builder.HasKey(e => e.Id);
		builder.Property(e => e.Id).ValueGeneratedNever();
		builder.Property(e => e.Action).HasMaxLength(50);
		builder.Property(e => e.Details).HasMaxLength(1000);
		builder.HasIndex(e => new { e.RaffleId, e.OccurredAt, e.Id });
		builder.HasIndex(e => new { e.RaffleId, e.Sequence }).IsUnique();
	}
}
