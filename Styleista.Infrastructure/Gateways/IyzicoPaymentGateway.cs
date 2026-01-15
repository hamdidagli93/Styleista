using Iyzipay;
using Iyzipay.Model;
using Iyzipay.Request;
using Microsoft.Extensions.Configuration;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces;

namespace Styleista.Infrastructure.Gateways;

public class IyzicoPaymentGateway : IPaymentGateway
{
    private readonly Options _options;

    public IyzicoPaymentGateway(IConfiguration configuration)
    {
        _options = new Options
        {
            ApiKey = configuration["IyzicoSettings:ApiKey"],
            SecretKey = configuration["IyzicoSettings:SecretKey"],
            BaseUrl = configuration["IyzicoSettings:BaseUrl"]
        };
    }

    public async Task<PaymentInitResult> InitiatePaymentAsync(PaymentRequest request)
    {
        var iyzicoRequest = new CreateCheckoutFormInitializeRequest
        {
            Locale = Locale.TR.ToString(),
            ConversationId = request.ConversationId,
            Price = request.Amount.ToString("F2", System.Globalization.CultureInfo.InvariantCulture),
            PaidPrice = request.Amount.ToString("F2", System.Globalization.CultureInfo.InvariantCulture),
            Currency = Currency.TRY.ToString(),
            BasketId = request.BasketId,
            PaymentGroup = PaymentGroup.PRODUCT.ToString(),
            CallbackUrl = request.CallbackUrl,
            EnabledInstallments = new List<int> { 1, 2, 3, 6, 9 }
        };

        iyzicoRequest.Buyer = new Buyer
        {
            Id = request.Buyer.Id,
            Name = request.Buyer.Name,
            Surname = request.Buyer.Surname,
            Email = request.Buyer.Email,
            IdentityNumber = "11111111111",
            RegistrationAddress = request.Buyer.Address,
            City = request.Buyer.City,
            Country = "Turkey",
            Ip = "85.34.78.112"
        };

        iyzicoRequest.ShippingAddress = new Iyzipay.Model.Address
        {
            ContactName = request.ShippingAddress.ContactName,
            City = request.ShippingAddress.City,
            Country = request.ShippingAddress.Country,
            Description = request.ShippingAddress.Description
        };

        iyzicoRequest.BillingAddress = new Iyzipay.Model.Address
        {
            ContactName = request.BillingAddress.ContactName,
            City = request.BillingAddress.City,
            Country = request.BillingAddress.Country,
            Description = request.BillingAddress.Description
        };

        iyzicoRequest.BasketItems = new List<BasketItem>();
        foreach (var item in request.BasketItems)
        {
            iyzicoRequest.BasketItems.Add(new BasketItem
            {
                Id = item.Id,
                Name = item.Name,
                Category1 = item.Category,
                ItemType = BasketItemType.PHYSICAL.ToString(),
                Price = item.Price.ToString("F2", System.Globalization.CultureInfo.InvariantCulture)
            });
        }

        var result = await CheckoutFormInitialize.Create(iyzicoRequest, _options);

        return new PaymentInitResult
        {
            Success = result.Status == "success",
            ErrorMessage = result.ErrorMessage,
            Token = result.Token,
            PaymentPageUrl = result.PaymentPageUrl,
            CheckoutFormContent = result.CheckoutFormContent
        };
    }

    public async Task<PaymentVerifyResult> VerifyPaymentAsync(string token)
    {
        var request = new RetrieveCheckoutFormRequest { Token = token };
        var result = await CheckoutForm.Retrieve(request, _options);

        return new PaymentVerifyResult
        {
            Success = result.Status == "success" && result.PaymentStatus == "SUCCESS",
            ErrorMessage = result.ErrorMessage,
            PaymentId = result.PaymentId
        };

    }
}