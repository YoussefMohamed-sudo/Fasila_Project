using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Helpers;

namespace Application.Interfaces
{
    public interface IArticleService 
    {
       Task<ArticleDto> GetByIdAsync(int id);
       Task<ArticleDto> GetBySlugAsync(string slug);
       Task<IEnumerable<ArticleSummaryDto>> GetAllAsync(int? categoryId = null);
       Task<PagedResult<ArticleSummaryDto>> GetPagedAsync(DTOs.PaginationFilter filter, int? categoryId = null);
        Task<ArticleDto> CreateAsync(CreateArticleDto createArticleDto);
        Task<ArticleDto> UpdateAsync(int id, UpdateArticleDto updateArticleDto);
        Task<bool> DeleteAsync(int id);
    }
}