using Styleista.Domain.Common;
using Styleista.Domain.Enums;

namespace Styleista.Domain.Entities
{
    public class Address : BaseEntity
    {
        public Guid UserId { get; set; }
        public virtual AppUser AppUser { get; set; }

        public required string Title { get; set; }

        public Guid CityId { get; set; }
        public virtual City City { get; set; }

        public Guid DistrictId { get; set; }
        public virtual District District { get; set; }

        public required string FullAddress { get; set; }
        public string? ZipCode { get; set; }
        public string Country { get; set; } = "Türkiye";

        public AddressType Type { get; set; } = AddressType.Both;
    }
}
