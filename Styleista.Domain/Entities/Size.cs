using Styleista.Domain.Common;

namespace Styleista.Domain.Entities
{
    public sealed class Size : BaseEntity
    {
        public required string Name { get; set; }
        public string DisplayText { get; set; }
    }
}
