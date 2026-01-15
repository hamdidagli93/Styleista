using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Styleista.Domain.Entities;

namespace Styleista.Infrastructure.Configurations
{
    public class CartConfiguration : IEntityTypeConfiguration<Cart>
    {
        public void Configure(EntityTypeBuilder<Cart> builder)
        {
            builder.Property(c => c.TotalPrice).HasColumnType("decimal(18,2)");

            builder.HasMany(c => c.CartItems)
                   .WithOne(ci => ci.Cart)
                   .HasForeignKey(ci => ci.CartId)
                   .OnDelete(DeleteBehavior.Cascade);

            // AppUser ile ilişki
            builder.HasOne(c => c.AppUser)
                   .WithMany() // Kullanıcı tarafında Cart listesi yok, tek yönlü
                   .HasForeignKey(c => c.UserId)
                   .OnDelete(DeleteBehavior.Cascade);

            builder.ToTable("Carts");
        }
    }
}
