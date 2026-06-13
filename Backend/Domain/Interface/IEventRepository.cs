using Domain.Entities;

namespace Domain.Interface
{
    public interface IEventRepository : IGenericRepository<Event>
    {
        Task<(IEnumerable<Event> Items, int TotalCount)> GetAllAsync(int page, int pageSize, int? categoryId = null);
        Task<Event?> GetBySlugAsync(string slug);
    }
}
