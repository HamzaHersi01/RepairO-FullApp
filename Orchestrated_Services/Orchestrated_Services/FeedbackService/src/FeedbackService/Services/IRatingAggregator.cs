using FeedbackService.Data;

namespace FeedbackService.Services
{
    public interface IRatingAggregator
    {
        Task UpdateProviderAverageAsync(Guid providerId, FeedbackDbContext db);
    }
}