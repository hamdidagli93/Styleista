using Styleista.Domain.Common;

namespace Styleista.Domain.Entities
{
    public class District : BaseEntity
    {
        public string Name { get; set; }

        public Guid CityId { get; set; }
        public virtual City City { get; set; }
    }
}