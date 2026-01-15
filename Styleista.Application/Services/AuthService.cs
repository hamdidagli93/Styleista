using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Application.Interfaces.Services;
using Styleista.Application.Wrappers;
using Styleista.Domain.Entities;
using Styleista.Domain.Enums;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace Styleista.Application.Services
{
    public class AuthService : IAuthService
    {
        private readonly IGenericRepository<AppUser> _userRepository;
        private readonly IConfiguration _configuration;

        public AuthService(IGenericRepository<AppUser> userRepository, IConfiguration configuration)
        {
            _userRepository = userRepository;
            _configuration = configuration;
        }

        public async Task<ServiceResponse<bool>> RegisterAsync(RegisterDto registerDto)
        {
            var existingUsers = await _userRepository.FindAsync(u => u.Email == registerDto.Email);
            if (existingUsers.Any())
            {
                return new ServiceResponse<bool>("Bu e-posta adresi zaten kullanımda.");
            }

            string passwordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password);

            var newUser = new AppUser
            {
                Id = Guid.NewGuid(),
                FirstName = registerDto.FirstName,
                LastName = registerDto.LastName,
                Email = registerDto.Email,
                PasswordHash = passwordHash,
                Role = UserRole.Customer,
                CreatedDate = DateTime.Now,
                IsActive = true,
                IsDeleted = false
            };

            await _userRepository.AddAsync(newUser);
            await _userRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Kayıt başarılı." };
        }

        public async Task<ServiceResponse<TokenDto>> LoginAsync(LoginDto loginDto)
        {
            var users = await _userRepository.FindAsync(u => u.Email == loginDto.Email);
            var user = users.FirstOrDefault();

            if (user == null)
                return new ServiceResponse<TokenDto>("Bu e-posta adresiyle kayıtlı bir hesap bulunamadı.");

            bool isPasswordValid = BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash);

            if (!isPasswordValid)
                return new ServiceResponse<TokenDto>("E-posta veya şifre hatalı.");

            var tokenDto = GenerateJwtToken(user, loginDto.RememberMe);

            return new ServiceResponse<TokenDto>(tokenDto) { Message = "Giriş başarılı." };
        }

        public async Task<ServiceResponse<List<UserListDto>>> GetAllUsersAsync()
        {
            var users = await _userRepository.GetAllAsync();

            var dtos = users
                .Where(u => !u.IsDeleted)
                .Select(u => new UserListDto
                {
                    Id = u.Id,
                    Email = u.Email,
                    FirstName = u.FirstName,
                    LastName = u.LastName
                })
                .ToList();

            return new ServiceResponse<List<UserListDto>>(dtos);
        }


        private TokenDto GenerateJwtToken(AppUser user, bool rememberMe = false)
        {
            var jwtSettings = _configuration.GetSection("JwtSettings");
            var secretKey = Encoding.UTF8.GetBytes(jwtSettings["SecretKey"]);

            var claims = new List<Claim>
             {
                 new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                 new Claim(ClaimTypes.Email, user.Email),
                 new Claim(ClaimTypes.Role, user.Role.ToString())
             };

            var credentials = new SigningCredentials(new SymmetricSecurityKey(secretKey), SecurityAlgorithms.HmacSha256);

            var expirationMinutes = rememberMe
                ? 43200 
                : double.Parse(jwtSettings["DurationInMinutes"]);

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.Now.AddMinutes(expirationMinutes),
                Issuer = jwtSettings["Issuer"],
                Audience = jwtSettings["Audience"],
                SigningCredentials = credentials
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var token = tokenHandler.CreateToken(tokenDescriptor);

            return new TokenDto
            {
                AccessToken = tokenHandler.WriteToken(token),
                Expiration = tokenDescriptor.Expires.Value,
                UserId = user.Id.ToString(),
                Role = user.Role.ToString()
            };
        }

        public async Task<ServiceResponse<ProfileDto>> GetProfileAsync(Guid userId)
        {
            var user = await _userRepository.GetByIdAsync(userId);

            if (user == null || user.IsDeleted)
                return new ServiceResponse<ProfileDto>("Kullanıcı bulunamadı.");

            var profileDto = new ProfileDto
            {
                Id = user.Id.ToString(),
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                Role = user.Role.ToString(),
                CreatedDate = user.CreatedDate
            };

            return new ServiceResponse<ProfileDto>(profileDto);
        }

        public async Task<ServiceResponse<bool>> ChangePasswordAsync(Guid userId, ChangePasswordDto dto)
        {
            var user = await _userRepository.GetByIdAsync(userId);

            if (user == null || user.IsDeleted)
                return new ServiceResponse<bool>("Kullanıcı bulunamadı.");

            if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, user.PasswordHash))
                return new ServiceResponse<bool>("Mevcut şifre hatalı.");

            if (string.IsNullOrEmpty(dto.NewPassword) || dto.NewPassword.Length < 6)
                return new ServiceResponse<bool>("Yeni şifre en az 6 karakter olmalıdır.");

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            user.UpdatedDate = DateTime.Now;

            await _userRepository.UpdateAsync(user);
            await _userRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Şifre başarıyla değiştirildi." };
        }

        public async Task<ServiceResponse<bool>> UpdateProfileAsync(Guid userId, UpdateProfileDto dto)
        {
            var user = await _userRepository.GetByIdAsync(userId);

            if (user == null || user.IsDeleted)
                return new ServiceResponse<bool>("Kullanıcı bulunamadı.");

            if (string.IsNullOrWhiteSpace(dto.FirstName) || string.IsNullOrWhiteSpace(dto.LastName))
                return new ServiceResponse<bool>("Ad ve soyad boş olamaz.");

            if (dto.FirstName.Length > 50 || dto.LastName.Length > 50)
                return new ServiceResponse<bool>("Ad ve soyad en fazla 50 karakter olabilir.");

            user.FirstName = dto.FirstName.Trim();
            user.LastName = dto.LastName.Trim();
            user.UpdatedDate = DateTime.Now;

            await _userRepository.UpdateAsync(user);
            await _userRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Profil başarıyla güncellendi." };
        }
    }
}