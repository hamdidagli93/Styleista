namespace Styleista.Application.DTOs
{
    public class InitiatePaymentDto
    {
        public Guid AddressId { get; set; }
        public string? CouponCode { get; set; }
    }

    public class PaymentResultDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string? PaymentPageUrl { get; set; }

        public string? CheckoutFormContent { get; set; }
        public string? Token { get; set; }
    }

    public class PaymentCallbackDto
    {
        public string Token { get; set; }
    }

    public class PaymentCompleteResultDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public Guid? OrderId { get; set; }
    }

    public class PaymentRequest
    {
        public string ConversationId { get; set; }
        public decimal Amount { get; set; }
        public string BasketId { get; set; }
        public string CallbackUrl { get; set; }
        public PaymentBuyer Buyer { get; set; }
        public PaymentAddress ShippingAddress { get; set; }
        public PaymentAddress BillingAddress { get; set; }
        public List<PaymentBasketItem> BasketItems { get; set; }
    }

    public class PaymentBuyer
    {
        public string Id { get; set; }
        public string Name { get; set; }
        public string Surname { get; set; }
        public string Email { get; set; }
        public string Address { get; set; }
        public string City { get; set; }
    }

    public class PaymentAddress
    {
        public string ContactName { get; set; }
        public string City { get; set; }
        public string Country { get; set; }
        public string Description { get; set; }
    }

    public class PaymentBasketItem
    {
        public string Id { get; set; }
        public string Name { get; set; }
        public string Category { get; set; }
        public decimal Price { get; set; }
    }

    public class PaymentInitResult
    {
        public bool Success { get; set; }
        public string? ErrorMessage { get; set; }
        public string? Token { get; set; }
        public string? PaymentPageUrl { get; set; }

        public string? CheckoutFormContent { get; set; }
    }

    public class PaymentVerifyResult
    {
        public bool Success { get; set; }
        public string? ErrorMessage { get; set; }
        public string? PaymentId { get; set; }
    }


}