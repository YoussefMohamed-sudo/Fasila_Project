using Domain.Entities;
using Domain.Interface;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Infrastructure.Repositories
{
    public class GalleryRepository : GenericRepository<GalleryItem>, IGalleryRepository
    {
        public GalleryRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<GalleryItem>> GetHomePageItemsAsync()
        {
            return await _context.GalleryItems
                .Where(x => x.IsActive && x.ShowOnHomePage)
                .OrderBy(x => x.DisplayOrder)
                .ThenByDescending(x => x.CreatedAt)
                .ToListAsync();
        }
    }
}
