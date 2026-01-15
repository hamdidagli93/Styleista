using Styleista.Domain.Common;

namespace Styleista.Domain.Entities
{
    public sealed class Color : BaseEntity
    {
        public required string Name { get; set; }
        public required string HexCode { get; set; }
    }
}
