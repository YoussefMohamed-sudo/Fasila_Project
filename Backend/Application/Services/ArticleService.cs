using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Helpers;
using Application.Interfaces;
using AutoMapper;
using Domain.Entities;
using Domain.Interface;

namespace Application.Services
{
    public class ArticleService : IArticleService
    {
        private readonly IArticleRepository _articleRepository;
        private readonly IPhotoService _photoService;
        private readonly IMapper _mapper;
        public ArticleService(IArticleRepository articleRepository, IPhotoService photoService, IMapper mapper)
        {
            _articleRepository = articleRepository;
            _photoService = photoService;
            _mapper = mapper;
        }

        public async Task<ArticleDto> GetByIdAsync(int id)
        {
            var article = await _articleRepository.GetByIdAsync(id);
            return _mapper.Map<ArticleDto>(article);
        }

        public async Task<ArticleDto> GetBySlugAsync(string slug)
        {
            var article = await _articleRepository.GetBySlugAsync(slug);
            return _mapper.Map<ArticleDto>(article);
        }

        public async Task<IEnumerable<ArticleSummaryDto>> GetAllAsync(int? categoryId = null)
        {
            var articles = await _articleRepository.GetAllAsync(categoryId);
            return _mapper.Map<IEnumerable<ArticleSummaryDto>>(articles);
        }

        public async Task<PagedResult<ArticleSummaryDto>> GetPagedAsync(PaginationFilter filter, int? categoryId = null)
        {
            var (items, totalCount) = await _articleRepository.GetPagedAsync(filter.PageNumber, filter.PageSize, categoryId);
            var dtos = _mapper.Map<IEnumerable<ArticleSummaryDto>>(items);
            
            return new PagedResult<ArticleSummaryDto>
            {
                Items = dtos,
                TotalCount = totalCount,
                PageNumber = filter.PageNumber,
                PageSize = filter.PageSize
            };
        }

        public async Task<ArticleDto> CreateAsync(CreateArticleDto createArticleDto)
        {
            var article = _mapper.Map<Article>(createArticleDto);
            article.PublishedDate = DateTime.UtcNow;
            
            // Auto-generate slug
            article.Slug = Helpers.SlugHelper.GenerateSlug(article.TitleEn);

            var createdArticle = await _articleRepository.AddAsync(article);
            
            return _mapper.Map<ArticleDto>(createdArticle);
        }

        public async Task<ArticleDto> UpdateAsync(int id, UpdateArticleDto updateArticleDto)
        {
            var existingArticle = await _articleRepository.GetByIdAsync(id);
            if (existingArticle == null)
                return null;

            _mapper.Map(updateArticleDto, existingArticle);
            existingArticle.LastModifiedDate = DateTime.UtcNow;

            // Regenerate slug if TitleEn changed
            if (!string.IsNullOrEmpty(updateArticleDto.TitleEn))
            {
                existingArticle.Slug = Helpers.SlugHelper.GenerateSlug(updateArticleDto.TitleEn);
            }

            var updatedArticle = await _articleRepository.UpdateAsync(existingArticle);
            
            return _mapper.Map<ArticleDto>(updatedArticle);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var article = await _articleRepository.GetByIdAsync(id);
            if (article == null) return false;

            if (!string.IsNullOrEmpty(article.ImageUrl))
            {
                await _photoService.DeletePhotoByUrlAsync(article.ImageUrl);
            }

            return await _articleRepository.DeleteAsync(id);
        }
    }
}
