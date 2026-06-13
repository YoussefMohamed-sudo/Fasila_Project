using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities;

namespace Domain.Interface
{
    public interface IArticleRepository
    {
        Task<Article?> GetByIdAsync(int id);
        Task<Article?> GetBySlugAsync(string slug);
        Task<IEnumerable<Article>> GetAllAsync(int? categoryId = null);
        Task<(IEnumerable<Article> Items, int TotalCount)> GetPagedAsync(int pageNumber, int pageSize, int? categoryId = null);
        Task<Article> AddAsync(Article article);
        Task<Article> UpdateAsync(Article article);
        Task<bool> DeleteAsync(int id);
    }
}