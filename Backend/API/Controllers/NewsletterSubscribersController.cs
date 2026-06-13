using System;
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
    public class NewsletterSubscribersController : ControllerBase
    {
        private readonly INewsletterSubscriberService _service;
        private readonly ICaptchaService _captchaService;

        public NewsletterSubscribersController(INewsletterSubscriberService service, ICaptchaService captchaService)
        {
            _service = service;
            _captchaService = captchaService;
        }

        [HttpPost]
        public async Task<ActionResult<Response<NewsletterSubscriberDto>>> Subscribe([FromBody] CreateNewsletterSubscriberDto createDto)
        {
            try
            {
                if (!await _captchaService.VerifyTokenAsync(createDto.CaptchaToken ?? ""))
                {
                    return BadRequest(new Response<NewsletterSubscriberDto>(null!, "Invalid captcha", false));
                }

                var subscriber = await _service.SubscribeAsync(createDto);
                return CreatedAtAction(nameof(Subscribe), new { id = subscriber.Id }, new Response<NewsletterSubscriberDto>(subscriber, "Subscribed successfully", true));
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new Response<NewsletterSubscriberDto>(null!, ex.Message, false));
            }
        }

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Response<IEnumerable<NewsletterSubscriberDto>>>> GetAll()
        {
            var subscribers = await _service.GetAllAsync();
            return Ok(new Response<IEnumerable<NewsletterSubscriberDto>>(subscribers, "Subscribers retrieved successfully", true));
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Response<bool>>> Delete(int id)
        {
            var result = await _service.DeleteAsync(id);
            if (!result) return NotFound(new Response<bool>(false, "Subscriber not found", false));
            return Ok(new Response<bool>(true, "Subscriber deleted successfully", true));
        }
    }
}
