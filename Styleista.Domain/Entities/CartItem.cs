using Styleista.Domain.Common;

namespace Styleista.Domain.Entities
{
    public sealed class CartItem : BaseEntity
    {
        public Guid CartId { get; set; }
        public Cart Cart { get; set; }

        public Guid ProductVariantId { get; set; }
        public ProductVariant ProductVariant { get; set; }

        public int Quantity { get; set; }
    }
}
