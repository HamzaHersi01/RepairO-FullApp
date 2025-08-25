using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.Text;

namespace FeedbackService.Services
{
    public static class JwtAuth
    {
        public static void Configure(JwtBearerOptions options, IConfiguration config)
        {
            var jwtSecret = config["JWT_SECRET"] ?? Environment.GetEnvironmentVariable("JWT_SECRET");
            
            if (!string.IsNullOrEmpty(jwtSecret))
            {
                // Use symmetric key (HS256) to match other microservices
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
                    ValidateIssuer = false,
                    ValidateAudience = false,
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.Zero
                };
            }
            else
            {
                // Fallback to Authority/Audience configuration for OIDC
                options.Authority = config["Auth:Authority"];
                options.Audience = config["Auth:Audience"];
            }
            
            options.RequireHttpsMetadata = false;
        }
    }
}