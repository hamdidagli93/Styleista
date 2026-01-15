using Styleista.Domain.Common;

namespace Styleista.Domain.Entities
{
    public class City : BaseEntity
    {
        public string Name { get; set; }
        public string PlateCode { get; set; }

        public virtual ICollection<District> Districts { get; set; }
    }
}
