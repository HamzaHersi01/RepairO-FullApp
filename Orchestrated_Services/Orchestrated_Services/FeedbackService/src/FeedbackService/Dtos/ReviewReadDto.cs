namespace FeedbackService.Dtos
{
    public class ReviewReadDto
    {
        public Guid Id { get; set; }
        public int Rating { get; set; }
        public string? Comment { get; set; }
        public Guid ReviewerId { get; set; }
        public DateTime CreatedAtUtc { get; set; }
    }
}