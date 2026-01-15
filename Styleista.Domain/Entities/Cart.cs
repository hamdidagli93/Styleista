using Styleista.Domain.Common;

namespace Styleista.Domain.Entities
{
    public sealed class Cart : BaseEntity
    {
        public Guid UserId { get; set; }
        public AppUser AppUser { get; set; }
        public ICollection<CartItem> CartItems { get; set; }
        public decimal TotalPrice { get; set; }
    }
}
