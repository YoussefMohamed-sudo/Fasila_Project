using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PartnersController : ControllerBase
    {
        private readonly IPartnerService _partnerService;

        public PartnersController(IPartnerService partnerService)
        {
            _partnerService = partnerService;
        }

        [HttpGet]
        public async Task<ActionResult<Response<IEnumerable<PartnerDto>>>> GetAll()
        {
            var partners = await _partnerService.GetAllAsync();
            return Ok(new Response<IEnumerable<PartnerDto>>(partners, "Partners retrieved successfully", true));
        }

        [HttpGet("active")]
        public async Task<ActionResult<Response<IEnumerable<PartnerDto>>>> GetActive()
        {
            var partners = await _partnerService.GetActiveAsync();
            return Ok(new Response<IEnumerable<PartnerDto>>(partners, "Active partners retrieved successfully", true));
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Response<PartnerDto>>> GetById(int id)
        {
            var partner = await _partnerService.GetByIdAsync(id);
            if (partner == null) return NotFound(new Response<PartnerDto>(null!, "Partner not found", false));
            return Ok(new Response<PartnerDto>(partner, "Partner retrieved successfully", true));
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Response<PartnerDto>>> Create(CreatePartnerDto createPartnerDto)
        {
            var partner = await _partnerService.CreateAsync(createPartnerDto);
            return CreatedAtAction(nameof(GetById), new { id = partner.Id }, new Response<PartnerDto>(partner, "Partner created successfully", true));
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Response<PartnerDto>>> Update(int id, UpdatePartnerDto updatePartnerDto)
        {
            var partner = await _partnerService.UpdateAsync(id, updatePartnerDto);
            if (partner == null) return NotFound(new Response<PartnerDto>(null!, "Partner not found", false));
            return Ok(new Response<PartnerDto>(partner, "Partner updated successfully", true));
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Response<bool>>> Delete(int id)
        {
            var result = await _partnerService.DeleteAsync(id);
            if (!result) return NotFound(new Response<bool>(false, "Partner not found", false));
            return Ok(new Response<bool>(true, "Partner deleted successfully", true));
        }
    }
}
