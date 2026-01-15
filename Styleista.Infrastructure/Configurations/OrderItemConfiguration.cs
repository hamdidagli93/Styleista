using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Styleista.Domain.Entities;

namespace Styleista.Infrastructure.Configurations
{
    public class OrderItemConfiguration : IEntityTypeConfiguration<OrderItem>
    {
        public void Configure(EntityTypeBuilder<OrderItem> builder)
        {
            // İşte o DONMUŞ FİYAT alanı
            builder.Property(oi => oi.Price).HasColumnType("decimal(18,2)");
            builder.ToTable("OrderItems");
        }
    }
}
