using EmployeeLeaveM.DTOs;
using System.Text.Json;
using System.Net;

namespace EmployeeLeaveM.Middleware
{
    public class ExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ExceptionMiddleware> _logger;
        private readonly IWebHostEnvironment _environment;
        public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger, IWebHostEnvironment environment)
        {
            _next = next;
            _logger = logger;
            _environment = environment;
        }

           public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                // Execute the next middleware in the pipeline
                await _next(context);
            }
            catch (Exception ex)
            {
                // Log the exception for monitoring and debugging
                _logger.LogError(ex, "An unhandled exception occurred: {ExceptionMessage}", ex.Message);

                // Set response content type to JSON
                context.Response.ContentType = "application/json";

                // Handle exception and get appropriate response
                var response = HandleException(context, ex);

                // Write the error response to the HTTP response body
                await context.Response.WriteAsJsonAsync(response);
            }
        }

             private ErrorResponse HandleException(HttpContext context, Exception exception)
        {
            var response = new ErrorResponse();

            switch (exception)
            {
                case KeyNotFoundException:
                    context.Response.StatusCode = StatusCodes.Status404NotFound;
                    response.StatusCode = StatusCodes.Status404NotFound;
                    response.Message = exception.Message;
                    break;

                case InvalidOperationException:
                    context.Response.StatusCode = StatusCodes.Status400BadRequest;
                    response.StatusCode = StatusCodes.Status400BadRequest;
                    response.Message = exception.Message;
                    break;

                case ArgumentException:
                    context.Response.StatusCode = StatusCodes.Status400BadRequest;
                    response.StatusCode = StatusCodes.Status400BadRequest;
                    response.Message = exception.Message;
                    break;

                case UnauthorizedAccessException:
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    response.StatusCode = StatusCodes.Status401Unauthorized;
                    response.Message = exception.Message;
                    break;

                case TaskCanceledException:
                    context.Response.StatusCode = StatusCodes.Status408RequestTimeout;
                    response.StatusCode = StatusCodes.Status408RequestTimeout;
                    response.Message = "Request timeout.";
                    break;

                default:
                    context.Response.StatusCode = StatusCodes.Status500InternalServerError;
                    response.StatusCode = StatusCodes.Status500InternalServerError;
                    response.Message = "An unexpected error occurred.";
                    break;
            }

        
            // In development environment, include exception details for debugging
            if (_environment.IsDevelopment())
            {
                response.Details = exception.ToString();
            }

            return response;
        }
    }
}
