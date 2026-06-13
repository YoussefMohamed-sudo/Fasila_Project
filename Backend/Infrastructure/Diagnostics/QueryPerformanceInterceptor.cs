using System.Diagnostics;
using System.Data.Common;
using Microsoft.Extensions.Logging;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace Infrastructure.Diagnostics
{
    public class QueryPerformanceInterceptor : DbCommandInterceptor
    {
        private readonly ILogger<QueryPerformanceInterceptor> _logger;

        public QueryPerformanceInterceptor(ILogger<QueryPerformanceInterceptor> logger)
        {
            _logger = logger;
        }

        public override async ValueTask<InterceptionResult<DbDataReader>> ReaderExecutingAsync(
            DbCommand command,
            CommandEventData eventData,
            InterceptionResult<DbDataReader> result,
            CancellationToken cancellationToken = default)
        {
            var stopwatch = Stopwatch.StartNew();
            
            var baseResult = await base.ReaderExecutingAsync(command, eventData, result, cancellationToken);
            
            stopwatch.Stop();
            
            if (stopwatch.ElapsedMilliseconds > 100)
            {
                _logger.LogWarning(
                    "SLOW QUERY ({ElapsedMs}ms): {CommandText}",
                    stopwatch.ElapsedMilliseconds,
                    command.CommandText.Length > 200 ? command.CommandText.Substring(0, 200) + "..." : command.CommandText
                );
            }
            
            return baseResult;
        }

        public override async ValueTask<DbDataReader> ReaderExecutedAsync(
            DbCommand command,
            CommandExecutedEventData eventData,
            DbDataReader result,
            CancellationToken cancellationToken = default)
        {
            if (eventData.Duration.TotalMilliseconds > 100)
            {
                _logger.LogWarning(
                    "SLOW QUERY EXECUTION ({ElapsedMs}ms): {CommandText}",
                    eventData.Duration.TotalMilliseconds,
                    command.CommandText.Length > 200 ? command.CommandText.Substring(0, 200) + "..." : command.CommandText
                );
            }
            else
            {
                _logger.LogDebug(
                    "Query executed in {ElapsedMs}ms",
                    eventData.Duration.TotalMilliseconds
                );
            }

            return await base.ReaderExecutedAsync(command, eventData, result, cancellationToken);
        }
    }
}
