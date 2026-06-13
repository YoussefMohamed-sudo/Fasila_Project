using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities;
using Domain.Interface;
using Domain.Models;
namespace Domain.Interface
{
    public interface IProductRepository
    {
        Task<Product?> GetByIdAsync(int id);
        Task<Product?> GetBySlugAsync(string slug);
        Task<Product?> SearchAsync(string query);
        Task<(IEnumerable<Product> Items, int TotalCount)> GetAllAsync(int page, int pageSize);
        Task<(IEnumerable<ProductSummary> Items, int TotalCount)> GetProductSummariesAsync(int page, int pageSize);
        Task<IEnumerable<ProductSummary>> GetLatestProductSummariesAsync(int count);
        Task<Product> AddAsync(Product product);
        Task<Product> UpdateAsync(Product product);
        Task<bool> DeleteAsync(int id);
    }
} 