using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using AutoMapper;
using Domain.Entities;
using Domain.Interface;

namespace Application.Services
{
    public class ProductService : IProductService
    {
        private readonly IProductRepository _productRepository;
        private readonly IPhotoService _photoService;
        private readonly IMapper _mapper;
        private readonly IFavoriteService _favoriteService;
        public ProductService(IProductRepository productRepository, IPhotoService photoService, IMapper mapper, IFavoriteService favoriteService)
        {
            _productRepository = productRepository;
            _photoService = photoService;
            _mapper = mapper;
            _favoriteService = favoriteService;
        }

        public async Task<ProductDto> GetByIdAsync(int id, int? userId = null)
        {
            var product = await _productRepository.GetByIdAsync(id);
            var dto = _mapper.Map<ProductDto>(product);
            if (dto != null && userId.HasValue)
            {
                dto.IsFav = await _favoriteService.IsFavoriteAsync(userId.Value, id);
            }
            return dto;
        }

        public async Task<ProductDto> GetBySlugAsync(string slug, int? userId = null)
        {
            var product = await _productRepository.GetBySlugAsync(slug);
            var dto = _mapper.Map<ProductDto>(product);
            if (dto != null && userId.HasValue)
            {
                dto.IsFav = await _favoriteService.IsFavoriteAsync(userId.Value, dto.Id);
            }
            return dto;
        }

        public async Task<ProductDto> SearchAsync(string query, int? userId = null)
        {
            var product = await _productRepository.SearchAsync(query);
            var dto = _mapper.Map<ProductDto>(product);
            if (dto != null && userId.HasValue)
            {
                dto.IsFav = await _favoriteService.IsFavoriteAsync(userId.Value, dto.Id);
            }
            return dto;
        }
        public async Task<PagedResult<ProductSummaryDto>> GetAllAsync(int page, int pageSize, int? userId = null)
        {
            var (productSummaries, totalCount) = await _productRepository.GetProductSummariesAsync(page, pageSize);
            var productDtos = _mapper.Map<IEnumerable<ProductSummaryDto>>(productSummaries).ToList();
            
            if (userId.HasValue)
            {
                var favoriteIds = await _favoriteService.GetFavoriteProductIdsAsync(userId.Value);
                foreach (var item in productDtos)
                {
                    item.IsFav = favoriteIds.Contains(item.Id);
                }
            }

            return new PagedResult<ProductSummaryDto>
            {
                Items = productDtos,
                TotalCount = totalCount,
                PageNumber = page,
                PageSize = pageSize
            };
        }

        public async Task<IEnumerable<ProductSummaryDto>> GetLatestProductsAsync(int count, int? userId = null)
        {
            var products = await _productRepository.GetLatestProductSummariesAsync(count);
            var productDtos = _mapper.Map<IEnumerable<ProductSummaryDto>>(products).ToList();

            if (userId.HasValue)
            {
                var favoriteIds = await _favoriteService.GetFavoriteProductIdsAsync(userId.Value);
                foreach (var item in productDtos)
                {
                    item.IsFav = favoriteIds.Contains(item.Id);
                }
            }

            return productDtos;
        }

        public async Task<ProductDto> CreateAsync(CreateProductDto createProductDto)
        {
            var product = _mapper.Map<Product>(createProductDto);
            product.CreatedAt = DateTime.UtcNow;
            
            // Auto-generate slug from Name (prefer English, fallback to Arabic)
            product.Slug = Helpers.SlugHelper.GenerateSlug(!string.IsNullOrEmpty(product.NameEn) ? product.NameEn : product.NameAr);

            // Ensure non-null values for database columns that might have NOT NULL constraints
            product.ImageUrl ??= string.Empty;
            product.NameAr ??= string.Empty;
            product.NameEn ??= string.Empty;
            product.DescriptionAr ??= string.Empty;
            product.DescriptionEn ??= string.Empty;
            product.UsageInstructionsAr ??= string.Empty;
            product.UsageInstructionsEn ??= string.Empty;

            var createdProduct = await _productRepository.AddAsync(product);
            
            return _mapper.Map<ProductDto>(createdProduct);
        }

        public async Task<ProductDto> UpdateAsync(int id, UpdateProductDto updateProductDto)
        {
            var existingProduct = await _productRepository.GetByIdAsync(id);
            if (existingProduct == null)
                return null;

            // Clear existing images and specifications if new ones are provided
            if (updateProductDto.ProductImages != null)
            {
                existingProduct.ProductImages.Clear();
            }
            if (updateProductDto.ProductSpecifications != null)
            {
                existingProduct.ProductSpecifications.Clear();
            }

            _mapper.Map(updateProductDto, existingProduct);
            existingProduct.UpdatedAt = DateTime.UtcNow;
            
            // Regenerate slug if Name changed (optional, but good practice)
            if (!string.IsNullOrEmpty(updateProductDto.NameEn))
            {
                existingProduct.Slug = Helpers.SlugHelper.GenerateSlug(updateProductDto.NameEn);
            }
            else if (!string.IsNullOrEmpty(updateProductDto.NameAr))
            {
                existingProduct.Slug = Helpers.SlugHelper.GenerateSlug(updateProductDto.NameAr);
            }

            // Ensure non-null values for database columns that might have NOT NULL constraints
            existingProduct.ImageUrl ??= string.Empty;
            existingProduct.NameAr ??= string.Empty;
            existingProduct.NameEn ??= string.Empty;
            existingProduct.DescriptionAr ??= string.Empty;
            existingProduct.DescriptionEn ??= string.Empty;
            existingProduct.UsageInstructionsAr ??= string.Empty;
            existingProduct.UsageInstructionsEn ??= string.Empty;

            var updatedProduct = await _productRepository.UpdateAsync(existingProduct);
            
            return _mapper.Map<ProductDto>(updatedProduct);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var product = await _productRepository.GetByIdAsync(id);
            if (product == null) return false;

            // Delete primary image from Cloudinary
            if (!string.IsNullOrEmpty(product.ImageUrl))
            {
                await _photoService.DeletePhotoByUrlAsync(product.ImageUrl);
            }

            // Delete secondary images from Cloudinary
            if (product.ProductImages != null)
            {
                foreach (var img in product.ProductImages)
                {
                    await _photoService.DeletePhotoByUrlAsync(img.ImageUrl);
                }
            }

            return await _productRepository.DeleteAsync(id);
        }
    }
}
 