public class ProductDto
{
    public Guid Id { get; set; }
    public string Name { get; set; }
    public string Description { get; set; }
    public decimal Price { get; set; }

    public Guid CategoryId { get; set; }
    public string CategoryName { get; set; }
    public string CoverImage { get; set; }
    public Guid? DefaultVariantId { get; set; }
    public DateTime CreatedDate { get; set; }

}
