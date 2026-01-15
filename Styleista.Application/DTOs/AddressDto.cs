using Styleista.Domain.Enums;

public class AddressDto
{
    public Guid Id { get; set; }
    public string Title { get; set; }
    public Guid CityId { get; set; }
    public string CityName { get; set; }
    public Guid DistrictId { get; set; }
    public string DistrictName { get; set; }
    public string FullAddress { get; set; }
    public string? ZipCode { get; set; }
    public string Country { get; set; }
    public AddressType Type { get; set; }
}