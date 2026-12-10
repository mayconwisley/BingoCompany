using BingoCompany.Domain.Entities;
using BingoCompany.Domain.NumberRaffles;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BingoCompany.Infrastructure.Persistence.Configurations;

public sealed class NumberRaffleConfiguration : IEntityTypeConfiguration<NumberRaffle>
{
	public void Configure(EntityTypeBuilder<NumberRaffle> builder)
	{
		builder.ToTable("NumberRaffles", table => table.HasCheckConstraint("CK_NumberRaffles_Range", "\"Minimum\" >= 1 AND \"Maximum\" >= \"Minimum\" AND \"Maximum\"::bigint - \"Minimum\"::bigint < 10000"));
		builder.HasKey(r => r.Id);
		builder.Property(r => r.Id).ValueGeneratedNever();
		builder.Property(r => r.Name).HasMaxLength(150);
		builder.Property(r => r.PublicCode).HasMaxLength(32);
		builder.Property(r => r.SnapshotHash).HasMaxLength(64);
		builder.Property(r => r.SequenceHash).HasMaxLength(64);
		builder.Property(r => r.VerificationSecret).HasMaxLength(64);
		builder.HasIndex(r => r.PublicCode).IsUnique();
		builder.HasIndex(r => new { r.CompanyId, r.CreatedAt });
		builder.HasOne<Company>().WithMany().HasForeignKey(r => r.CompanyId).OnDelete(DeleteBehavior.Restrict);
		builder.HasMany(r => r.PrizeDetails).WithOne().HasForeignKey(prize => prize.RaffleId);
		builder.HasMany(r => r.PrintedNumbers).WithOne().HasForeignKey(item => item.RaffleId);
		builder.HasMany(r => r.Tickets).WithOne().HasForeignKey(t => t.RaffleId);
		builder.HasMany(r => r.Extractions).WithOne().HasForeignKey(e => e.RaffleId);
		builder.HasMany(r => r.Audit).WithOne().HasForeignKey(e => e.RaffleId);
	}
}
