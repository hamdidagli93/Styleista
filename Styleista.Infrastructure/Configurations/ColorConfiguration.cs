using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Styleista.Domain.Entities;

namespace Styleista.Infrastructure.Configurations
{
    public class ColorConfiguration : IEntityTypeConfiguration<Color>
    {
        public void Configure(EntityTypeBuilder<Color> builder)
        {
            builder.Property(c => c.Name).IsRequired().HasMaxLength(50);
            builder.Property(c => c.HexCode).IsRequired().HasMaxLength(7); // #FFFFFF
            builder.ToTable("Colors");
        }
    }
}