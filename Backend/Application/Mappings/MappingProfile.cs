using AutoMapper;
using Application.DTOs;
using Domain.Entities;
using System.Linq;
using System;

namespace Application.Mappings
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // Product Mappings
            CreateMap<Product, ProductDto>()
                .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameEn : string.Empty))
                .ForMember(dest => dest.CategoryNameAr, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameAr : string.Empty))
                .ForMember(dest => dest.CategoryNameEn, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameEn : string.Empty))
                .ForMember(dest => dest.ProductImages, opt => opt.MapFrom(src => src.ProductImages ?? new List<ProductImage>()))
                .ForMember(dest => dest.ProductSpecifications, opt => opt.MapFrom(src => src.ProductSpecifications ?? new List<ProductSpecification>()))
                .ForMember(dest => dest.AverageRating, opt => opt.MapFrom(src => 
                    src.Reviews != null && src.Reviews.Any(r => r.IsApproved) 
                        ? Math.Round(src.Reviews.Where(r => r.IsApproved).Average(r => r.Rating), 1) 
                        : 0))
                .ForMember(dest => dest.ReviewCount, opt => opt.MapFrom(src => 
                    src.Reviews != null ? src.Reviews.Count(r => r.IsApproved) : 0))
                .ForMember(dest => dest.Reviews, opt => opt.MapFrom(src => 
                    src.Reviews != null ? src.Reviews.Where(r => r.IsApproved).OrderByDescending(r => r.CreatedAt).ToList() : new List<Review>()));
            
            CreateMap<Product, ProductSummaryDto>()
                .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameEn : string.Empty))
                .ForMember(dest => dest.CategoryNameAr, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameAr : string.Empty))
                .ForMember(dest => dest.CategoryNameEn, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameEn : string.Empty))
                .ForMember(dest => dest.AverageRating, opt => opt.MapFrom(src => 
                    src.Reviews != null && src.Reviews.Any(r => r.IsApproved) 
                        ? Math.Round(src.Reviews.Where(r => r.IsApproved).Average(r => r.Rating), 1) 
                        : 0))
                .ForMember(dest => dest.ReviewCount, opt => opt.MapFrom(src => 
                    src.Reviews != null ? src.Reviews.Count(r => r.IsApproved) : 0));
            
            CreateMap<Domain.Models.ProductSummary, ProductSummaryDto>()
                .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.CategoryNameEn));

            CreateMap<CreateProductDto, Product>()
                .ForMember(dest => dest.ProductImages, opt => opt.MapFrom(src => src.ProductImages))
                .ForMember(dest => dest.ProductSpecifications, opt => opt.MapFrom(src => src.ProductSpecifications));
            CreateMap<UpdateProductDto, Product>()
                .ForMember(dest => dest.ProductImages, opt => opt.MapFrom(src => src.ProductImages))
                .ForMember(dest => dest.ProductSpecifications, opt => opt.MapFrom(src => src.ProductSpecifications));

            // ProductImage Mappings
            CreateMap<ProductImage, ProductImageDto>();
            CreateMap<CreateProductImageDto, ProductImage>();

            // ProductSpecification Mappings
            CreateMap<ProductSpecification, ProductSpecificationDto>();
            CreateMap<CreateProductSpecificationDto, ProductSpecification>();

            // Category Mappings
            CreateMap<Category, CategoryDto>()
                .ForMember(dest => dest.ParentCategoryName, opt => opt.MapFrom(src => src.ParentCategory != null ? src.ParentCategory.NameEn : string.Empty))
                .ForMember(dest => dest.SubCategories, opt => opt.MapFrom(src => src.SubCategories ?? new List<Category>()));
            
            CreateMap<Category, CategoryWithProductsDto>()
                .IncludeBase<Category, CategoryDto>()
                .ForMember(dest => dest.Products, opt => opt.MapFrom(src => src.Products ?? new List<Product>()));

            CreateMap<CreateCategoryDto, Category>();
            CreateMap<UpdateCategoryDto, Category>();

            // Event Mappings
            CreateMap<Event, EventDto>()
                .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameEn : string.Empty))
                .ForMember(dest => dest.CategoryNameAr, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameAr : string.Empty))
                .ForMember(dest => dest.CategoryNameEn, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameEn : string.Empty))
                .ForMember(dest => dest.EventMedia, opt => opt.MapFrom(src => src.EventMedia ?? new List<EventMedia>()))
                .ForMember(dest => dest.ImageUrl, opt => opt.MapFrom(src => 
                    src.EventMedia != null && src.EventMedia.Any(m => m.Type == Domain.Entities.MediaType.Image)
                    ? (src.EventMedia.Where(m => m.Type == Domain.Entities.MediaType.Image).OrderBy(m => m.DisplayOrder).FirstOrDefault(m => m.IsPrimary) 
                       ?? src.EventMedia.Where(m => m.Type == Domain.Entities.MediaType.Image).OrderBy(m => m.DisplayOrder).First()).Url 
                    : string.Empty))
                .ForMember(dest => dest.VideoUrl, opt => opt.MapFrom(src => 
                    src.EventMedia != null && src.EventMedia.Any(m => m.Type == Domain.Entities.MediaType.Video)
                    ? (src.EventMedia.Where(m => m.Type == Domain.Entities.MediaType.Video).OrderBy(m => m.DisplayOrder).FirstOrDefault(m => m.IsPrimary) 
                       ?? src.EventMedia.Where(m => m.Type == Domain.Entities.MediaType.Video).OrderBy(m => m.DisplayOrder).First()).Url 
                    : string.Empty));

            CreateMap<Event, EventSummaryDto>()
                .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameEn : string.Empty))
                .ForMember(dest => dest.CategoryNameAr, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameAr : string.Empty))
                .ForMember(dest => dest.CategoryNameEn, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameEn : string.Empty))
                .ForMember(dest => dest.DescriptionAr, opt => opt.MapFrom(src => src.DescriptionAr))
                .ForMember(dest => dest.DescriptionEn, opt => opt.MapFrom(src => src.DescriptionEn))
                .ForMember(dest => dest.ImageUrl, opt => opt.MapFrom(src => 
                    src.EventMedia != null && src.EventMedia.Any(m => m.Type == Domain.Entities.MediaType.Image)
                    ? (src.EventMedia.Where(m => m.Type == Domain.Entities.MediaType.Image).OrderBy(m => m.DisplayOrder).FirstOrDefault(m => m.IsPrimary) 
                       ?? src.EventMedia.Where(m => m.Type == Domain.Entities.MediaType.Image).OrderBy(m => m.DisplayOrder).First()).Url 
                    : string.Empty))
                .ForMember(dest => dest.VideoUrl, opt => opt.MapFrom(src => 
                    src.EventMedia != null && src.EventMedia.Any(m => m.Type == Domain.Entities.MediaType.Video)
                    ? (src.EventMedia.Where(m => m.Type == Domain.Entities.MediaType.Video).OrderBy(m => m.DisplayOrder).FirstOrDefault(m => m.IsPrimary) 
                       ?? src.EventMedia.Where(m => m.Type == Domain.Entities.MediaType.Video).OrderBy(m => m.DisplayOrder).First()).Url 
                    : string.Empty));
            CreateMap<CreateEventDto, Event>()
                .ForMember(dest => dest.EventMedia, opt => opt.MapFrom(src => src.EventMedia));
            CreateMap<UpdateEventDto, Event>()
                .ForMember(dest => dest.EventMedia, opt => opt.MapFrom(src => src.EventMedia));

            // EventImage Mappings
            CreateMap<EventMedia, EventMediaDto>().ReverseMap();

            // FAQ Mappings
            CreateMap<FAQ, FAQDto>();
            CreateMap<CreateFAQDto, FAQ>();
            CreateMap<UpdateFAQDto, FAQ>();

            // Review Mappings
            CreateMap<Review, ReviewDto>()
                .ForMember(dest => dest.ProductName, opt => opt.MapFrom(src => src.Product != null ? src.Product.NameEn : string.Empty));
            CreateMap<CreateReviewDto, Review>();
            CreateMap<UpdateReviewDto, Review>();

            // ContactMessage Mappings
            CreateMap<ContactMessage, ContactMessageDto>();
            CreateMap<CreateContactMessageDto, ContactMessage>();
            CreateMap<UpdateContactMessageDto, ContactMessage>()
                .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

            // User Mappings
            CreateMap<User, UserDto>();
            CreateMap<CreateUserDto, User>()
                .ForMember(dest => dest.PasswordHash, opt => opt.Ignore()); // Password hashing handled in service
            CreateMap<UpdateUserDto, User>();

            // Article Mappings
            CreateMap<Article, ArticleDto>()
                .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameEn : string.Empty))
                .ForMember(dest => dest.CategoryNameAr, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameAr : string.Empty))
                .ForMember(dest => dest.CategoryNameEn, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameEn : string.Empty));

            CreateMap<Article, ArticleSummaryDto>()
                .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameEn : string.Empty))
                .ForMember(dest => dest.CategoryNameAr, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameAr : string.Empty))
                .ForMember(dest => dest.CategoryNameEn, opt => opt.MapFrom(src => src.Category != null ? src.Category.NameEn : string.Empty));
            CreateMap<CreateArticleDto, Article>();
            CreateMap<UpdateArticleDto, Article>();
            // Gallery Mappings
            CreateMap<GalleryItem, GalleryDto>();
            CreateMap<CreateGalleryDto, GalleryItem>();
            CreateMap<UpdateGalleryDto, GalleryItem>();

            // Partner Mappings
            CreateMap<Partner, PartnerDto>();
            CreateMap<CreatePartnerDto, Partner>();
            CreateMap<UpdatePartnerDto, Partner>();

            // TeamMember Mappings
            CreateMap<TeamMember, TeamMemberDto>();
            CreateMap<TeamMemberCreateDto, TeamMember>();
            CreateMap<TeamMemberUpdateDto, TeamMember>()
                .ForMember(dest => dest.Id, opt => opt.Ignore());

            // NewsletterSubscriber Mappings
            CreateMap<NewsletterSubscriber, NewsletterSubscriberDto>();
            CreateMap<CreateNewsletterSubscriberDto, NewsletterSubscriber>();

            // Order Mappings
            CreateMap<Order, OrderDto>()
                .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()));
            CreateMap<OrderItem, OrderItemDto>()
                .ForMember(dest => dest.ProductName, opt => opt.MapFrom(src => src.Product != null ? src.Product.NameEn : string.Empty))
                .ForMember(dest => dest.ImageUrl, opt => opt.MapFrom(src => src.Product != null && src.Product.ProductImages != null && src.Product.ProductImages.Any() ? src.Product.ProductImages.FirstOrDefault().ImageUrl : string.Empty))
                .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()));
            CreateMap<CreateOrderDto, Order>();
            CreateMap<CreateOrderItemDto, OrderItem>();
        }
    }
}
