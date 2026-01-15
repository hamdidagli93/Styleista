namespace Styleista.Application.DTOs
{
    public class FavoriteDto
    {
        public Guid Id { get; set; }
        public Guid ProductId { get; set; }
        public string ProductName { get; set; }
        public decimal Price { get; set; }
        public string CategoryName { get; set; }
        public string CoverImage { get; set; }
        public DateTime AddedDate { get; set; }
    }
}
