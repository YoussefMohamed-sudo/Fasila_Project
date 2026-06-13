using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TeamMembersController : ControllerBase
    {
        private readonly ITeamMemberService _teamMemberService;

        public TeamMembersController(ITeamMemberService teamMemberService)
        {
            _teamMemberService = teamMemberService;
        }

        [HttpGet]
        public async Task<ActionResult<Response<IEnumerable<TeamMemberDto>>>> GetAll()
        {
            var members = await _teamMemberService.GetAllAsync();
            return Ok(new Response<IEnumerable<TeamMemberDto>>(members, "Team members retrieved successfully", true));
        }

        [HttpGet("active")]
        public async Task<ActionResult<Response<IEnumerable<TeamMemberDto>>>> GetActive()
        {
            var members = await _teamMemberService.GetActiveAsync();
            return Ok(new Response<IEnumerable<TeamMemberDto>>(members, "Active team members retrieved successfully", true));
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Response<TeamMemberDto>>> GetById(int id)
        {
            var member = await _teamMemberService.GetByIdAsync(id);
            if (member == null) return NotFound(new Response<TeamMemberDto>(null!, "Team member not found", false));
            return Ok(new Response<TeamMemberDto>(member, "Team member retrieved successfully", true));
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Response<TeamMemberDto>>> Create(TeamMemberCreateDto createDto)
        {
            var member = await _teamMemberService.CreateAsync(createDto);
            return CreatedAtAction(nameof(GetById), new { id = member.Id }, new Response<TeamMemberDto>(member, "Team member created successfully", true));
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Response<TeamMemberDto>>> Update(int id, TeamMemberUpdateDto updateDto)
        {
            var member = await _teamMemberService.UpdateAsync(id, updateDto);
            if (member == null) return NotFound(new Response<TeamMemberDto>(null!, "Team member not found", false));
            return Ok(new Response<TeamMemberDto>(member, "Team member updated successfully", true));
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Response<bool>>> Delete(int id)
        {
            var result = await _teamMemberService.DeleteAsync(id);
            if (!result) return NotFound(new Response<bool>(false, "Team member not found", false));
            return Ok(new Response<bool>(true, "Team member deleted successfully", true));
        }
    }
}
