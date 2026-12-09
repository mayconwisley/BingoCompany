using BingoCompany.Domain.NumberRaffles;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BingoCompany.Infrastructure.Persistence.Configurations;

public sealed class RafflePrizeConfiguration : IEntityTypeConfiguration<RafflePrize>
{
	public void Configure(EntityTypeBuilder<RafflePrize> builder)
	{
		builder.ToTable("RafflePrizes"); builder.HasKey(prize => prize.Id);
		builder.Property(prize => prize.Id).ValueGeneratedNever();
		builder.Property(prize => prize.Name).HasMaxLength(150);
		builder.HasIndex(prize => new { prize.RaffleId, prize.Position }).IsUnique();
	}
}
