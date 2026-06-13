using Domain.Entities;
using Domain.Interface;
using Infrastructure.Data;

namespace Infrastructure.Repositories
{
    public class TeamMemberRepository : GenericRepository<TeamMember>, ITeamMemberRepository
    {
        public TeamMemberRepository(ApplicationDbContext context) : base(context)
        {
        }
    }
}
