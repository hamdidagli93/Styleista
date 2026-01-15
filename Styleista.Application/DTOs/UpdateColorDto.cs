using System;

namespace Styleista.Application.DTOs
{
    public class UpdateColorDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string HexCode { get; set; }
    }
}