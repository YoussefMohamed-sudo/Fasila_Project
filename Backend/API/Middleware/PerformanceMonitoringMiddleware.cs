using System.Diagnostics;

namespace API.Middleware
{
    public class PerformanceMonitoringMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<PerformanceMonitoringMiddleware> _logger;

        public PerformanceMonitoringMiddleware(RequestDelegate next, ILogger<PerformanceMonitoringMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            var stopwatch = Stopwatch.StartNew();
            var path = context.Request.Path;
            var method = context.Request.Method;

            try
            {
                await _next(context);
            }
            finally
            {
                stopwatch.Stop();
                var elapsedMs = stopwatch.ElapsedMilliseconds;

                // Log slow requests (> 300ms)
                if (elapsedMs > 300)
                {
                    _logger.LogWarning(
                        "SLOW REQUEST: {Method} {Path} took {ElapsedMs}ms - Status: {StatusCode}",
                        method,
                        path,
                        elapsedMs,
                        context.Response.StatusCode
                    );
                }
                else
                {
                    _logger.LogInformation(
                        " {Method} {Path} - {ElapsedMs}ms - Status: {StatusCode}",
                        method,
                        path,
                        elapsedMs,
                        context.Response.StatusCode
                    );
                }
            }
        }
    }
}
