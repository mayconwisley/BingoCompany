using BingoCompany.Domain.NumberRaffles;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
namespace BingoCompany.Infrastructure.Persistence.Configurations;

public sealed class RafflePrintedNumberConfiguration : IEntityTypeConfiguration<RafflePrintedNumber>
{
	public void Configure(EntityTypeBuilder<RafflePrintedNumber> builder)
	{
		builder.ToTable("RafflePrintedNumbers");
		builder.HasKey(item => item.Id);
		builder.Property(item => item.Id).ValueGeneratedNever();
		builder.Property(item => item.Code).HasMaxLength(32);
		builder.Ignore(item => item.QrCodeValue);
		builder.HasIndex(item => new { item.RaffleId, item.Number }).IsUnique();
		builder.HasIndex(item => new { item.RaffleId, item.Code }).IsUnique();
		builder.HasIndex(item => new { item.RaffleId, item.GenerationRequestId });
		builder.HasOne<RaffleTicket>().WithMany().HasForeignKey(item => item.TicketId).OnDelete(DeleteBehavior.Restrict);
	}
}
