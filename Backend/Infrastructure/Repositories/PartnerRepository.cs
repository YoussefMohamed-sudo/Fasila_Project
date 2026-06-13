using Domain.Entities;
using Domain.Interface;
using Infrastructure.Data;

namespace Infrastructure.Repositories
{
    public class PartnerRepository : GenericRepository<Partner>, IPartnerRepository
    {
        public PartnerRepository(ApplicationDbContext context) : base(context)
        {
        }
    }
}
