using Styleista.Domain.Common;

namespace Styleista.Domain.Entities
{
    public sealed class ProductComment : BaseEntity
    {
        public Guid UserId { get; set; } // DÜZELTİLDİ: Guid
        public AppUser AppUser { get; set; }

        public Guid ProductId { get; set; }
        public Product Product { get; set; }

        public string Text { get; set; }
        public int StarRating { get; set; }
        public bool IsApproved { get; set; }
    }
}
