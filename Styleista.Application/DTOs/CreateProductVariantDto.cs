using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Styleista.Application.DTOs
{
    public class CreateProductVariantDto
    {
        public Guid ColorId { get; set; }
        public Guid SizeId { get; set; }
        public int StockQuantity { get; set; }
    }
}
