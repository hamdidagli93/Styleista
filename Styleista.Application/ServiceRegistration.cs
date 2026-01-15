using FluentValidation;
using Mapster;
using Microsoft.Extensions.DependencyInjection;
using Styleista.Application.Interfaces.Services;
using Styleista.Application.Services;
using System.Reflection;

namespace Styleista.Application
{
    public static class ServiceRegistration
    {
        public static void AddApplicationServices(this IServiceCollection services)
        {
            var assembly = Assembly.GetExecutingAssembly();

            TypeAdapterConfig.GlobalSettings.Scan(assembly);

            services.AddValidatorsFromAssembly(assembly);

            services.AddScoped<IProductService, ProductService>();
            services.AddScoped<ICategoryService, CategoryService>();
            services.AddScoped<IAuthService, AuthService>();
            services.AddScoped<ICartService, CartService>();
            services.AddScoped<IColorService, ColorService>();
            services.AddScoped<ISizeService, SizeService>();

            services.AddScoped<IOrderService, OrderService>();
            services.AddScoped<IAddressService, AddressService>();
            services.AddScoped<IFavoriteService, FavoriteService>();
            services.AddScoped<IProductCommentService, ProductCommentService>();
            services.AddScoped<ICouponService, CouponService>();
            services.AddScoped<IPaymentService, PaymentService>();

        }
    }
}