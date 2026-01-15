using Styleista.Domain.Common;

namespace Styleista.Domain.Entities
{
    public sealed class UserFavorite : BaseEntity
    {
        public Guid UserId { get; set; } 
        public AppUser AppUser { get; set; }
        public Guid ProductId { get; set; }
        public Product Product { get; set; }
    }
}
