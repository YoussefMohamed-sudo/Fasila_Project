using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface IPaymobService
    {
        Task<string> GetAuthTokenAsync();
        Task<int> RegisterOrderAsync(string authToken, decimal amount);
        Task<string> GetPaymentKeyAsync(string authToken, int orderId, decimal amount, PaymobBillingData billingData);
    }
}
