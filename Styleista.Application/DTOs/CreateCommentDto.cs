using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Styleista.Application.DTOs
{
    public class CreateCommentDto
    {
        public Guid ProductId { get; set; }
        public string Text { get; set; }
        public int StarRating { get; set; }

    }
}
