using FeedbackService.Data;
using Microsoft.EntityFrameworkCore;

namespace FeedbackService.Services
{
    public class RatingAggregator : IRatingAggregator
    {
        public async Task UpdateProviderAverageAsync(Guid providerId, FeedbackDbContext db)
        {
            // In a real system, this would persist to a separate aggregates table or emit an event.
            var avg = await db.Reviews
                .Where(r => r.ProviderId == providerId)
                .Select(r => (double?)r.Rating)
                .AverageAsync() ?? 0d;

            Console.WriteLine($"[Aggregator] Provider {providerId} new avg rating: {Math.Round(avg, 2)}");
        }
    }
}