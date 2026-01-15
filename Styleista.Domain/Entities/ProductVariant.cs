using Styleista.Domain.Common;

namespace Styleista.Domain.Entities
{
    public sealed class ProductVariant : BaseEntity
    {
        public Guid ProductId { get; set; }
        public Product Product { get; set; }

        public Guid ColorId { get; set; }
        public Color Color { get; set; }

        public Guid SizeId { get; set; }
        public Size Size { get; set; }

        public int StockQuantity { get; set; }
    }
}
