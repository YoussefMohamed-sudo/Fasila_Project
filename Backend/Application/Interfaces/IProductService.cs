using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface IProductService
    {
        Task<ProductDto> GetByIdAsync(int id, int? userId = null);
        Task<ProductDto> GetBySlugAsync(string slug, int? userId = null);
        Task<ProductDto> SearchAsync(string query, int? userId = null);
        Task<PagedResult<ProductSummaryDto>> GetAllAsync(int page, int pageSize, int? userId = null);
        Task<IEnumerable<ProductSummaryDto>> GetLatestProductsAsync(int count, int? userId = null);
        Task<ProductDto> CreateAsync(CreateProductDto createProductDto);
        Task<ProductDto> UpdateAsync(int id, UpdateProductDto updateProductDto);
        Task<bool> DeleteAsync(int id);
    }
} 