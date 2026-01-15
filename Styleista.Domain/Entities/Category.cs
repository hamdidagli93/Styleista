using Styleista.Domain.Common; 

namespace Styleista.Domain.Entities
{
    
    public sealed class Category : BaseEntity
    {
        public required string Name { get; set; }

        public Guid? ParentId { get; set; }
        public Category? Parent { get; set; }
        public ICollection<Product> Products { get; set; }
        public ICollection<Category> SubCategories { get; set; } = new List<Category>();
    }
}
