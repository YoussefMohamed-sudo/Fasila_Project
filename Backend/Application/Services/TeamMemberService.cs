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
    public class TeamMemberService : ITeamMemberService
    {
        private readonly ITeamMemberRepository _teamMemberRepository;
        private readonly IPhotoService _photoService;
        private readonly IMapper _mapper;

        public TeamMemberService(ITeamMemberRepository teamMemberRepository, IPhotoService photoService, IMapper mapper)
        {
            _teamMemberRepository = teamMemberRepository;
            _photoService = photoService;
            _mapper = mapper;
        }

        public async Task<IEnumerable<TeamMemberDto>> GetAllAsync()
        {
            var members = await _teamMemberRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<TeamMemberDto>>(members.OrderBy(m => m.DisplayOrder));
        }

        public async Task<IEnumerable<TeamMemberDto>> GetActiveAsync()
        {
            var members = await _teamMemberRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<TeamMemberDto>>(members.Where(m => m.IsActive).OrderBy(m => m.DisplayOrder));
        }

        public async Task<TeamMemberDto?> GetByIdAsync(int id)
        {
            var member = await _teamMemberRepository.GetByIdAsync(id);
            return member == null ? null : _mapper.Map<TeamMemberDto>(member);
        }

        public async Task<TeamMemberDto> CreateAsync(TeamMemberCreateDto createDto)
        {
            var member = _mapper.Map<TeamMember>(createDto);
            member.CreatedAt = DateTime.UtcNow;
            
            var createdMember = await _teamMemberRepository.AddAsync(member);
            return _mapper.Map<TeamMemberDto>(createdMember);
        }

        public async Task<TeamMemberDto?> UpdateAsync(int id, TeamMemberUpdateDto updateDto)
        {
            var member = await _teamMemberRepository.GetByIdAsync(id);
            if (member == null) return null;

            _mapper.Map(updateDto, member);
            member.UpdatedAt = DateTime.UtcNow;

            var updatedMember = await _teamMemberRepository.UpdateAsync(member);
            return _mapper.Map<TeamMemberDto>(updatedMember);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var member = await _teamMemberRepository.GetByIdAsync(id);
            if (member != null && !string.IsNullOrEmpty(member.ImageUrl))
            {
                await _photoService.DeletePhotoByUrlAsync(member.ImageUrl);
            }

            return await _teamMemberRepository.DeleteAsync(id);
        }
    }
}
