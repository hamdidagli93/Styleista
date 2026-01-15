using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Styleista.Application.DTOs
{
    public class ValidateCouponRequest
    {
        public string Code { get; set; }
        public decimal CartTotal { get; set; }
    }
}
