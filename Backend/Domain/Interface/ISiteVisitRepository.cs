using System.Threading.Tasks;
using Domain.Entities;

namespace Domain.Interface
{
    public interface ISiteVisitRepository : IGenericRepository<SiteVisit>
    {
        Task<int> GetTotalVisitsAsync();
        Task<(DateTime? Date, int Count)> GetMaxVisitsDayAsync();
        Task<(string PageUrl, int Count)> GetMostVisitedPageAsync();
    }
}
