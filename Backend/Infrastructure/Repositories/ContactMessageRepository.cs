using Domain.Entities;
using Domain.Interface;
using Infrastructure.Data;

namespace Infrastructure.Repositories
{
    public class ContactMessageRepository : GenericRepository<ContactMessage>, IContactMessageRepository
    {
        public ContactMessageRepository(ApplicationDbContext context) : base(context)
        {
        }
    }
}
