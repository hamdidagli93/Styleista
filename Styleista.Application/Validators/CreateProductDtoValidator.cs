using FluentValidation;
using Styleista.Application.DTOs;

namespace Styleista.Application.Validators
{
   
    public class CreateProductDtoValidator : AbstractValidator<CreateProductDto>
    {
        public CreateProductDtoValidator()
        {
            // İsim Kuralları
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Ürün adı boş olamaz.")
                .NotNull().WithMessage("Ürün adı zorunludur.")
                .MaximumLength(200).WithMessage("Ürün adı 200 karakteri geçemez.");

            // Fiyat Kuralları
            RuleFor(x => x.Price)
                .GreaterThan(0).WithMessage("Fiyat 0'dan büyük olmalıdır.");

            // Kategori Kuralları
            RuleFor(x => x.CategoryId)
                .NotEmpty().WithMessage("Bir kategori seçmelisiniz.");

            // Açıklama (Opsiyonel ama limitli)
            RuleFor(x => x.Description)
                .MaximumLength(1000).WithMessage("Açıklama çok uzun.");
        }
    }
}
