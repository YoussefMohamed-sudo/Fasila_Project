using Domain.Entities;

namespace Domain.Interface
{
    public interface ICategoryRepository : IGenericRepository<Category>
    {
        Task<IEnumerable<Category>> GetAllAsync(Domain.Enums.CategoryType? type = null);
        Task<Category?> GetWithProductsAsync(int id);
    }
}
