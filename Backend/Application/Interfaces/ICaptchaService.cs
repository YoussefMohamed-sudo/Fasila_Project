using System.Threading.Tasks;

namespace Application.Interfaces
{
    public interface ICaptchaService
    {
        Task<bool> VerifyTokenAsync(string token);
    }
}
