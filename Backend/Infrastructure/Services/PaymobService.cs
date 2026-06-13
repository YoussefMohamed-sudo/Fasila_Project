using System;
using System.Net.Http;
using System.Net.Http.Json;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.Extensions.Configuration;

namespace Infrastructure.Services
{
    public class PaymobService : IPaymobService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;
        private readonly string _merchantId;
        private const string BaseUrl = "https://accept.paymob.com/api";

        public PaymobService(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _configuration = configuration;
            _merchantId = _configuration["Paymob:MerchantId"] ?? string.Empty;
        }

        public async Task<string> GetAuthTokenAsync()
        {
            var apiKey = _configuration["Paymob:ApiKey"];
            if (string.IsNullOrEmpty(apiKey))
                throw new Exception("Paymob ApiKey is missing in configuration.");

            var response = await _httpClient.PostAsJsonAsync($"{BaseUrl}/auth/tokens", new { api_key = apiKey });
            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                throw new Exception($"Paymob Auth Token Failed: {response.StatusCode} - {error}");
            }
            var result = await response.Content.ReadFromJsonAsync<PaymobAuthResponse>();
            return result?.Token ?? throw new Exception("Paymob Auth Response was null or empty.");
        }

        public async Task<int> RegisterOrderAsync(string authToken, decimal amount)
        {
            var request = new PaymobOrderRequest
            {
                AuthToken = authToken,
                AmountCents = ((int)(amount * 100)).ToString(),
                DeliveryNeeded = "false",
                Items = new System.Collections.Generic.List<object>()
            };

            var response = await _httpClient.PostAsJsonAsync($"{BaseUrl}/ecommerce/orders", request);
            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                throw new Exception($"Paymob Register Order Failed: {response.StatusCode} - {error}");
            }
            var result = await response.Content.ReadFromJsonAsync<PaymobOrderResponse>();
            return result?.Id ?? throw new Exception("Paymob Order Response was null.");
        }

        public async Task<string> GetPaymentKeyAsync(string authToken, int orderId, decimal amount, PaymobBillingData billingData)
        {
            var integrationIdStr = _configuration["Paymob:IntegrationId"];
            if (string.IsNullOrEmpty(integrationIdStr) || integrationIdStr == "YOUR_TEST_INTEGRATION_ID")
                throw new Exception("Paymob IntegrationId is missing or not configured.");

            if (!int.TryParse(integrationIdStr, out var integrationId))
                throw new Exception("Paymob IntegrationId must be a valid number.");

            var request = new PaymobPaymentKeyRequest
            {
                AuthToken = authToken,
                AmountCents = ((int)(amount * 100)).ToString(),
                Expiration = 3600,
                OrderId = orderId.ToString(),
                BillingData = billingData,
                Currency = "EGP",
                IntegrationId = integrationId
            };

            var response = await _httpClient.PostAsJsonAsync($"{BaseUrl}/acceptance/payment_keys", request);
            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                throw new Exception($"Paymob Payment Key Failed: {response.StatusCode} - {error}");
            }
            var result = await response.Content.ReadFromJsonAsync<PaymobPaymentKeyResponse>();
            return result?.Token ?? throw new Exception("Paymob Payment Key Response was null.");
        }
    }
}
