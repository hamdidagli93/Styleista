namespace Styleista.Application.DTOs
{
    public class TokenDto
    {
        public string AccessToken { get; set; } 
        public DateTime Expiration { get; set; } 
        public string UserId { get; set; } 
        public string Role { get; set; } 
    }
}
