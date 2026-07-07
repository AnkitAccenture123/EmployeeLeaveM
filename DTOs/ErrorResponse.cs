namespace EmployeeLeaveM.DTOs
{
    /// <summary>
    /// Standard error response DTO returned by the global exception handling middleware.
    /// Provides consistent JSON format for all API errors across the application.
    /// </summary>
    public class ErrorResponse
    {
        /// <summary>
        /// HTTP status code of the error response
        /// </summary>
        public int StatusCode { get; set; }

        /// <summary>
        /// Human-readable error message describing what went wrong
        /// </summary>
        public string Message { get; set; } = string.Empty;

        /// <summary>
        /// Optional detailed error information for debugging (only in development)
        /// </summary>
        public string? Details { get; set; }

        /// <summary>
        /// UTC timestamp when the error occurred
        /// </summary>
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    }
}
