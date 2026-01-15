using Styleista.Domain.Common;

namespace Styleista.Domain.Entities
{
    public sealed class Product : BaseEntity
    {
        public required string Name { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }

        // İlişkiler
        public Guid CategoryId { get; set; }
        public Category Category { get; set; }

        public ICollection<ProductImage> ProductImages { get; set; }
        public ICollection<ProductVariant> ProductVariants { get; set; }
        public ICollection<ProductComment> ProductComments { get; set; }
    }
}
