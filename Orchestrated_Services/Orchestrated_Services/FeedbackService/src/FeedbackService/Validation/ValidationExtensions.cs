namespace FeedbackService.Validation
{
    public static class ValidationExtensions
    {
        public static Dictionary<string, string[]> Validate(this Dtos.CreateReviewDto dto)
        {
            var errors = new Dictionary<string, string[]>();
            if (dto.JobId == Guid.Empty) errors.Add("jobId", new[] { "jobId is required" });
            if (dto.ReviewerId == Guid.Empty) errors.Add("reviewerId", new[] { "reviewerId is required" });
            if (dto.ProviderId == Guid.Empty) errors.Add("providerId", new[] { "providerId is required" });
            if (dto.Rating < 1 || dto.Rating > 5) errors.Add("rating", new[] { "rating must be between 1 and 5" });
            if (!string.IsNullOrWhiteSpace(dto.Comment) && dto.Comment!.Length > 1000)
                errors.Add("comment", new[] { "comment cannot exceed 1000 characters" });
            return errors;
        }
    }
}