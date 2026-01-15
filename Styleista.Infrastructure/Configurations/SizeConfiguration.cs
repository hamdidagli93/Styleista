using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Styleista.Domain.Entities;

namespace Styleista.Infrastructure.Configurations
{
    public class SizeConfiguration : IEntityTypeConfiguration<Size>
    {
        public void Configure(EntityTypeBuilder<Size> builder)
        {
            builder.Property(s => s.Name).IsRequired().HasMaxLength(10);
            builder.Property(s => s.DisplayText).HasMaxLength(50);
            builder.ToTable("Sizes");
        }
    }
}
