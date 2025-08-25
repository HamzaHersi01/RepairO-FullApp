using Microsoft.EntityFrameworkCore;
using FeedbackService.Models;

namespace FeedbackService.Data
{
    public class FeedbackDbContext : DbContext
    {
        public FeedbackDbContext(DbContextOptions<FeedbackDbContext> options) : base(options) { }

        public DbSet<Review> Reviews => Set<Review>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Review>(e =>
            {
                e.ToTable("reviews");
                e.HasKey(r => r.Id);
                e.Property(r => r.Comment).HasMaxLength(1000);
                e.Property(r => r.Rating).IsRequired();
                e.HasIndex(r => r.ProviderId);
                e.HasIndex(r => r.JobId);
            });
        }
    }
}