using Styleista.Domain.Common;

namespace Styleista.Domain.Entities
{
    public sealed class ProductImage : BaseEntity
    {
        public required string Path { get; set; }
        public required string FileType { get; set; } // Image, Video, Gif

        public bool IsMain { get; set; }
        public Guid ProductId { get; set; }
        public Product Product { get; set; }


    }
}
