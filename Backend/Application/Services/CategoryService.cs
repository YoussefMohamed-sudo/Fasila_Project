using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using AutoMapper;
using Domain.Entities;
using Domain.Interface;

namespace Application.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly ICategoryRepository _categoryRepository;
        private readonly IPhotoService _photoService;
        private readonly IMapper _mapper;

        public CategoryService(ICategoryRepository categoryRepository, IPhotoService photoService, IMapper mapper)
        {
            _categoryRepository = categoryRepository;
            _photoService = photoService;
            _mapper = mapper;
        }

        public async Task<IEnumerable<CategoryDto>> GetAllCategoriesAsync(Domain.Enums.CategoryType? type = null)
        {
            var categories = await _categoryRepository.GetAllAsync(type);
            return _mapper.Map<IEnumerable<CategoryDto>>(categories);
        }

        public async Task<CategoryDto> GetCategoryByIdAsync(int id)
        {
            var category = await _categoryRepository.GetByIdAsync(id);
            return _mapper.Map<CategoryDto>(category);
        }

        public async Task<CategoryWithProductsDto> GetCategoryWithProductsAsync(int id)
        {
            var category = await _categoryRepository.GetWithProductsAsync(id);
            return _mapper.Map<CategoryWithProductsDto>(category);
        }

        public async Task<CategoryDto> CreateCategoryAsync(CreateCategoryDto categoryDto)
        {
            var category = _mapper.Map<Category>(categoryDto);
            
            // Ensure non-null values for database columns that might have NOT NULL constraints
            category.ImageUrl ??= string.Empty;
            category.DescriptionAr ??= string.Empty;
            category.DescriptionEn ??= string.Empty;
            
            var createdCategory = await _categoryRepository.AddAsync(category);
            return _mapper.Map<CategoryDto>(createdCategory);
        }

        public async Task<CategoryDto> UpdateCategoryAsync(int id, UpdateCategoryDto categoryDto)
        {
            var existingCategory = await _categoryRepository.GetByIdAsync(id);
            if (existingCategory == null) return null;

            _mapper.Map(categoryDto, existingCategory);
            
            // Ensure non-null values for database columns that might have NOT NULL constraints
            existingCategory.ImageUrl ??= string.Empty;
            existingCategory.DescriptionAr ??= string.Empty;
            existingCategory.DescriptionEn ??= string.Empty;

            var updatedCategory = await _categoryRepository.UpdateAsync(existingCategory);
            return _mapper.Map<CategoryDto>(updatedCategory);
        }

        public async Task<bool> DeleteCategoryAsync(int id)
        {
            var category = await _categoryRepository.GetByIdAsync(id);
            if (category != null && !string.IsNullOrEmpty(category.ImageUrl))
            {
                await _photoService.DeletePhotoByUrlAsync(category.ImageUrl);
            }

            return await _categoryRepository.DeleteAsync(id);
        }
    }
}
