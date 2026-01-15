using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Styleista.Domain.Entities;

namespace Styleista.Infrastructure.Configurations
{
    public class ProductCommentConfiguration : IEntityTypeConfiguration<ProductComment>
    {
        public void Configure(EntityTypeBuilder<ProductComment> builder)
        {
            builder.ToTable("ProductComments");

            builder.Property(c => c.Text).IsRequired().HasMaxLength(1000);
            builder.Property(c => c.StarRating).IsRequired();

            builder.HasOne(c => c.AppUser)
                .WithMany(u => u.ProductComments)
                .HasForeignKey(c => c.UserId);

            builder.HasOne(c => c.Product)
                .WithMany(p => p.ProductComments)
                .HasForeignKey(c => c.ProductId);
        }
    }
}