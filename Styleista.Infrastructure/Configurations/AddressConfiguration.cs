using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Styleista.Domain.Entities;

namespace Styleista.Infrastructure.Configurations
{
    public class AddressConfiguration : IEntityTypeConfiguration<Address>
    {
        public void Configure(EntityTypeBuilder<Address> builder)
        {
            builder.Property(a => a.Title).IsRequired().HasMaxLength(50);
            builder.Property(a => a.FullAddress).IsRequired().HasMaxLength(500);
            builder.Property(a => a.ZipCode).HasMaxLength(10);
            builder.Property(a => a.Country).HasMaxLength(100).HasDefaultValue("Türkiye");

            builder.HasOne(a => a.AppUser)
                   .WithMany(u => u.Addresses)
                   .HasForeignKey(a => a.UserId)
                   .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(a => a.City)
                   .WithMany()
                   .HasForeignKey(a => a.CityId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(a => a.District)
                   .WithMany()
                   .HasForeignKey(a => a.DistrictId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.ToTable("Addresses");
        }
    }
}
