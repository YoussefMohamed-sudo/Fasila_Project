using Domain.Entities;

namespace Domain.Interface
{
    public interface INewsletterSubscriberRepository : IGenericRepository<NewsletterSubscriber>
    {
        Task<bool> ExistsByEmailAsync(string email);
    }
}
