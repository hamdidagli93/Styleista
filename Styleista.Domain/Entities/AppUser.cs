using Styleista.Domain.Common;
using Styleista.Domain.Enums;

namespace Styleista.Domain.Entities
{
    public sealed class AppUser : BaseEntity
    {
        public required string FirstName { get; set; }
        public required string LastName { get; set; }
        public required string Email { get; set; }
        public required string PasswordHash { get; set; }
        public UserRole Role { get; set; }

        public ICollection<Address> Addresses { get; set; }


        public ICollection<ProductComment> ProductComments { get; set; }
        public ICollection<UserFavorite> Favorites { get; set; }

    }
}