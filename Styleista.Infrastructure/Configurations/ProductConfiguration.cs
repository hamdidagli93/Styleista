using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Styleista.Domain.Entities;

namespace Styleista.Infrastructure.Configurations
{
    public class ProductConfiguration : IEntityTypeConfiguration<Product>
    {
        public void Configure(EntityTypeBuilder<Product> builder)
        {
            builder.Property(p => p.Name).IsRequired().HasMaxLength(200);
            builder.Property(p => p.Description).HasMaxLength(1000);

            // Para birimi hassasiyeti (18 basamak, 2'si kuruş)
            builder.Property(p => p.Price).HasColumnType("decimal(18,2)");

            builder.ToTable("Products");
        }
    }
}
