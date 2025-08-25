using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace FeedbackService.Dtos
{
    public class CreateReviewDto
    {
        public Guid JobId { get; set; }
        public Guid ReviewerId { get; set; }
        public Guid ProviderId { get; set; }
        public int Rating { get; set; }
        public string? Comment { get; set; }
    }
}