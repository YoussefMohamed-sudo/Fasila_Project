using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using AutoMapper;
using Domain.Entities;
using Domain.Interface;

namespace Application.Services
{
    public class FAQService : IFAQService
    {
        private readonly IFAQRepository _faqRepository;
        private readonly IMapper _mapper;

        public FAQService(IFAQRepository faqRepository, IMapper mapper)
        {
            _faqRepository = faqRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<FAQDto>> GetAllFAQsAsync()
        {
            var faqs = await _faqRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<FAQDto>>(faqs);
        }

        public async Task<FAQDto> GetFAQByIdAsync(int id)
        {
            var faq = await _faqRepository.GetByIdAsync(id);
            return _mapper.Map<FAQDto>(faq);
        }

        public async Task<FAQDto> CreateFAQAsync(CreateFAQDto faqDto)
        {
            var faq = _mapper.Map<FAQ>(faqDto);
            var createdFAQ = await _faqRepository.AddAsync(faq);
            return _mapper.Map<FAQDto>(createdFAQ);
        }

        public async Task<FAQDto> UpdateFAQAsync(int id, UpdateFAQDto faqDto)
        {
            var existingFAQ = await _faqRepository.GetByIdAsync(id);
            if (existingFAQ == null) return null;

            _mapper.Map(faqDto, existingFAQ);
            var updatedFAQ = await _faqRepository.UpdateAsync(existingFAQ);
            return _mapper.Map<FAQDto>(updatedFAQ);
        }

        public async Task<bool> DeleteFAQAsync(int id)
        {
            return await _faqRepository.DeleteAsync(id);
        }
    }
}
