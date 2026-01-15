using Styleista.Domain.Enums;

public class CreateAddressDto
{
    public string Title { get; set; }
    public Guid CityId { get; set; }
    public Guid DistrictId { get; set; }
    public string FullAddress { get; set; }
    public string? ZipCode { get; set; }
    public string? Country { get; set; }
    public AddressType Type { get; set; } = AddressType.Both;
}