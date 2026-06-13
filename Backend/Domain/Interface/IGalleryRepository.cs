using Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Domain.Interface
{
    public interface IGalleryRepository : IGenericRepository<GalleryItem>
    {
        Task<IEnumerable<GalleryItem>> GetHomePageItemsAsync();
    }
}
