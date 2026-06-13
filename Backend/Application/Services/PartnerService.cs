using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using AutoMapper;
using Domain.Entities;
using Domain.Interface;

namespace Application.Services
{
    public class PartnerService : IPartnerService
    {
        private readonly IPartnerRepository _partnerRepository;
        private readonly IPhotoService _photoService;
        private readonly IMapper _mapper;

        public PartnerService(IPartnerRepository partnerRepository, IPhotoService photoService, IMapper mapper)
        {
            _partnerRepository = partnerRepository;
            _photoService = photoService;
            _mapper = mapper;
        }

        public async Task<IEnumerable<PartnerDto>> GetAllAsync()
        {
            var partners = await _partnerRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<PartnerDto>>(partners.OrderBy(x => x.DisplayOrder));
        }

        public async Task<IEnumerable<PartnerDto>> GetActiveAsync()
        {
            var partners = await _partnerRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<PartnerDto>>(partners.Where(x => x.IsActive).OrderBy(x => x.DisplayOrder));
        }

        public async Task<PartnerDto?> GetByIdAsync(int id)
        {
            var partner = await _partnerRepository.GetByIdAsync(id);
            return _mapper.Map<PartnerDto>(partner);
        }

        public async Task<PartnerDto> CreateAsync(CreatePartnerDto createPartnerDto)
        {
            var partner = _mapper.Map<Partner>(createPartnerDto);
            partner.CreatedAt = DateTime.UtcNow;
            var createdPartner = await _partnerRepository.AddAsync(partner);
            return _mapper.Map<PartnerDto>(createdPartner);
        }

        public async Task<PartnerDto?> UpdateAsync(int id, UpdatePartnerDto updatePartnerDto)
        {
            var existingPartner = await _partnerRepository.GetByIdAsync(id);
            if (existingPartner == null) return null;

            _mapper.Map(updatePartnerDto, existingPartner);
            var updatedPartner = await _partnerRepository.UpdateAsync(existingPartner);
            return _mapper.Map<PartnerDto>(updatedPartner);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var partner = await _partnerRepository.GetByIdAsync(id);
            if (partner != null && !string.IsNullOrEmpty(partner.LogoUrl))
            {
                await _photoService.DeletePhotoByUrlAsync(partner.LogoUrl);
            }

            return await _partnerRepository.DeleteAsync(id);
        }
    }
}
