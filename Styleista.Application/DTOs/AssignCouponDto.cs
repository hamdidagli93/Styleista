using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Styleista.Application.DTOs
{
    public class AssignCouponDto
    {
        public Guid CouponId { get; set; }
        public List<Guid> UserIds { get; set; }
    }
}
