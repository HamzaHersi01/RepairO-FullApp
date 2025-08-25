namespace FeedbackService.Models
{
    public class Review
    {
        public Guid Id { get; set; }
        public Guid JobId { get; set; }
        public Guid ReviewerId { get; set; }
        public Guid ProviderId { get; set; }
        public int Rating { get; set; } // 1..5
        public string? Comment { get; set; }
        public DateTime CreatedAtUtc { get; set; }
    }
}