namespace Styleista.Application.DTOs
{
    public class ProductCommentDto
    {
        public Guid Id { get; set; }
        public Guid ProductId { get; set; }
        public string ProductName { get; set; }
        public string UserName { get; set; }
        public string Text { get; set; }
        public int StarRating { get; set; }
        public bool IsApproved { get; set; }
        public DateTime CreatedDate { get; set; }
    }

}
