namespace Styleista.Application.DTOs
{
    public class ProductFilterDto
    {
        public Guid? CategoryId { get; set; }
        public decimal? MinPrice { get; set; }
        public decimal? MaxPrice { get; set; }
        public List<Guid>? ColorIds { get; set; }
        public List<Guid>? SizeIds { get; set; }
        public string? SortBy { get; set; }
    }
}
