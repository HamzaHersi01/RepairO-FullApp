using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using FeedbackService.Data;
using FeedbackService.Services;
using FeedbackService.Validation;
using FeedbackService.Dtos;
using FeedbackService.Models;

var builder = WebApplication.CreateBuilder(args);

// Db
var conn = Environment.GetEnvironmentVariable("POSTGRES_CONNECTION")
           ?? builder.Configuration.GetConnectionString("Postgres")
           ?? "Host=localhost;Port=5432;Database=feedbackdb;Username=postgres;Password=postgres";
builder.Services.AddDbContext<FeedbackDbContext>(opt => opt.UseNpgsql(conn));

// Services
builder.Services.AddScoped<IRatingAggregator, RatingAggregator>();

// Auth (JWT-ready, can be disabled in dev)
bool authEnabled = builder.Configuration.GetValue("Auth:Enabled", false);
if (authEnabled)
{
    builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
        .AddJwtBearer(options => JwtAuth.Configure(options, builder.Configuration));
    builder.Services.AddAuthorization();
}

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Feedback API", Version = "v1" });
    if (authEnabled)
    {
        c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            In = ParameterLocation.Header,
            Description = "Please enter a valid token",
            Name = "Authorization",
            Type = SecuritySchemeType.Http,
            BearerFormat = "JWT",
            Scheme = "Bearer"
        });
        c.AddSecurityRequirement(new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference
                    {
                        Type = ReferenceType.SecurityScheme,
                        Id = "Bearer"
                    }
                }, new string[] {}
            }
        });
    }
});

var app = builder.Build();

// Apply migrations automatically (for demo/dev)
try
{
    using (var scope = app.Services.CreateScope())
    {
        var db = scope.ServiceProvider.GetRequiredService<FeedbackDbContext>();
        
        // Wait for database to be ready
        var retryCount = 0;
        var maxRetries = 30;
        
        while (retryCount < maxRetries)
        {
            try
            {
                db.Database.CanConnect();
                break;
            }
            catch
            {
                Console.WriteLine($"Waiting for database connection... Attempt {retryCount + 1}/{maxRetries}");
                Thread.Sleep(2000);
                retryCount++;
            }
        }
        
        if (retryCount < maxRetries)
        {
            db.Database.Migrate();
            Console.WriteLine("Database migrations applied successfully.");
        }
        else
        {
            Console.WriteLine("Warning: Could not connect to database for migrations.");
        }
    }
}
catch (Exception ex)
{
    Console.WriteLine($"Error during database migration: {ex.Message}");
    Console.WriteLine("Continuing without migrations...");
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

if (authEnabled)
{
    app.UseAuthentication();
    app.UseAuthorization();
}

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

// Submit Review (POST /api/reviews)
app.MapPost("/api/reviews", async (CreateReviewDto dto, FeedbackDbContext db, IRatingAggregator agg) =>
{
    var errors = dto.Validate();
    if (errors.Count > 0) return Results.ValidationProblem(errors);

    var entity = new Review
    {
        Id = Guid.NewGuid(),
        JobId = dto.JobId,
        ReviewerId = dto.ReviewerId,
        ProviderId = dto.ProviderId,
        Rating = dto.Rating,
        Comment = dto.Comment?.Trim(),
        CreatedAtUtc = DateTime.UtcNow
    };

    db.Reviews.Add(entity);
    await db.SaveChangesAsync();

    // Optional: publish domain event here (e.g., via outbox) for other services to consume

    // Update provider aggregates
    await agg.UpdateProviderAverageAsync(entity.ProviderId, db);

    return Results.Created($"/api/reviews/{entity.Id}", new { message = "Review submitted successfully", id = entity.Id });
});

// Get Reviews for Service Provider (GET /api/reviews/{providerId})
app.MapGet("/api/reviews/{providerId:guid}", async (Guid providerId, FeedbackDbContext db) =>
{
    var items = await db.Reviews
        .Where(r => r.ProviderId == providerId)
        .OrderByDescending(r => r.CreatedAtUtc)
        .Select(r => new ReviewReadDto
        {
            Id = r.Id,
            Rating = r.Rating,
            Comment = r.Comment,
            ReviewerId = r.ReviewerId,
            CreatedAtUtc = r.CreatedAtUtc
        })
        .ToListAsync();

    var avg = items.Count > 0 ? Math.Round(items.Average(r => r.Rating), 2) : 0;

    return Results.Ok(new { providerId, averageRating = avg, reviews = items });
});

// Get aggregate average for a provider (GET /api/reviews/{providerId}/average)
app.MapGet("/api/reviews/{providerId:guid}/average", async (Guid providerId, FeedbackDbContext db) =>
{
    var avg = await db.Reviews
        .Where(r => r.ProviderId == providerId)
        .Select(r => (double?)r.Rating)
        .AverageAsync() ?? 0;
    return Results.Ok(new { providerId, averageRating = Math.Round(avg, 2) });
});

// Delete a review (soft delete optional)
app.MapDelete("/api/reviews/{id:guid}", async (Guid id, FeedbackDbContext db) =>
{
    var review = await db.Reviews.FindAsync(id);
    if (review is null) return Results.NotFound();
    db.Reviews.Remove(review);
    await db.SaveChangesAsync();
    return Results.NoContent();
});

app.Run();