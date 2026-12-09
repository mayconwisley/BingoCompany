using BingoCompany.Domain.NumberRaffles;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BingoCompany.Infrastructure.Persistence.Configurations;

public sealed class RaffleExtractionConfiguration : IEntityTypeConfiguration<RaffleExtraction>
{
	public void Configure(EntityTypeBuilder<RaffleExtraction> builder)
	{
		builder.ToTable("RaffleExtractions"); builder.HasKey(e => e.Id);
		builder.Property(e => e.Id).ValueGeneratedNever();
		builder.Property(e => e.Prize).HasMaxLength(150);
		builder.HasIndex(e => new { e.RaffleId, e.Number }).IsUnique();
		builder.HasIndex(e => new { e.RaffleId, e.Position }).IsUnique();
		builder.HasIndex(e => new { e.RaffleId, e.RequestId }).IsUnique();
	}
}
