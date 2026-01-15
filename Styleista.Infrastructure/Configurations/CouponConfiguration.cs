using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Styleista.Domain.Entities;

namespace Styleista.Infrastructure.Configurations
{
    public class CouponConfiguration : IEntityTypeConfiguration<Coupon>
    {
        public void Configure(EntityTypeBuilder<Coupon> builder)
        {
            builder.ToTable("Coupons");
            builder.Property(c => c.Code).IsRequired().HasMaxLength(50);
            builder.HasIndex(c => c.Code).IsUnique();
            builder.Property(c => c.Description).HasMaxLength(500);
            builder.Property(c => c.DiscountValue).HasColumnType("decimal(18,2)");
            builder.Property(c => c.MinimumOrderAmount).HasColumnType("decimal(18,2)");
            builder.Property(c => c.MaximumDiscountAmount).HasColumnType("decimal(18,2)");
        }
    }
}
