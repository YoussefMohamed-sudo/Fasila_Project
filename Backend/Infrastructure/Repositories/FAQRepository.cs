using Domain.Entities;
using Domain.Interface;
using Infrastructure.Data;

namespace Infrastructure.Repositories
{
    public class FAQRepository : GenericRepository<FAQ>, IFAQRepository
    {
        public FAQRepository(ApplicationDbContext context) : base(context)
        {
        }
    }
}
