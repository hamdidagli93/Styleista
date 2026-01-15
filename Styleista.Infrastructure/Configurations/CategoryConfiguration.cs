using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Styleista.Domain.Entities;

namespace Styleista.Infrastructure.Configurations
{
    public class CategoryConfiguration : IEntityTypeConfiguration<Category>
    {
        public void Configure(EntityTypeBuilder<Category> builder)
        {
            builder.Property(c => c.Name).IsRequired().HasMaxLength(50);
            builder.ToTable("Categories");

            builder.HasOne(c => c.Parent)           
                   .WithMany(c => c.SubCategories)  
                   .HasForeignKey(c => c.ParentId)  
                   .OnDelete(DeleteBehavior.Restrict); 
        
        }
    }
}
