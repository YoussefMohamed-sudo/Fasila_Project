using Application.DTOs;
using Application.Interfaces;
using AutoMapper;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly IPaymobService _paymobService;
        private readonly IConfiguration _configuration;

        public OrdersController(ApplicationDbContext context, IMapper mapper, IPaymobService paymobService, IConfiguration configuration)
        {
            _context = context;
            _mapper = mapper;
            _paymobService = paymobService;
            _configuration = configuration;
        }

        [HttpPost]
        public async Task<IActionResult> CreateOrder(CreateOrderDto createOrderDto)
        {
            if (string.IsNullOrEmpty(createOrderDto.PaymentMethod))
            {
                return BadRequest("يجب تحديد طريقة الدفع");
            }

            var pm = createOrderDto.PaymentMethod.ToLower();
            if (pm != "cash" && pm != "credit")
            {
                return BadRequest("طريقة الدفع غير مقبولة. يجب أن تكون cash أو credit.");
            }

            if (createOrderDto.OrderItems == null || !createOrderDto.OrderItems.Any())
            {
                return BadRequest("Order must have at least one item.");
            }

            var order = _mapper.Map<Order>(createOrderDto);
            order.OrderItems.Clear(); 
            order.CreatedAt = DateTime.UtcNow;
            order.Status = OrderStatus.Pending;
            order.TotalAmount = 0;

            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier)
                              ?? User.FindFirstValue("sub")
                              ?? User.FindFirstValue("nameid")
                              ?? User.Identity?.Name; // Fallback to Name

            if (string.IsNullOrEmpty(userIdClaim))
            {
                return Unauthorized("جلسة العمل انتهت أو غير صالحة. يرجى تسجيل الدخول مرة أخرى.");
            }

            // Parse ID
            if (!int.TryParse(userIdClaim, out int currentUserId))
            {
                // If it's not an int, maybe it's the username? Try to find user by name
                var u = await _context.Users.FirstOrDefaultAsync(x => x.Username == userIdClaim || x.Email == userIdClaim);
                if (u != null) currentUserId = u.Id;
                else return Unauthorized("تعذر تحديد هوية المستخدم من التوكن.");
            }

            // Use the ID from the token for security, unless it's an Admin specifying a different ID
            if (User.IsInRole("Admin") && createOrderDto.UserId.HasValue && createOrderDto.UserId.Value > 0)
            {
                order.UserId = createOrderDto.UserId.Value;
            }
            else
            {
                order.UserId = currentUserId;
            }

            var user = await _context.Users.FindAsync(order.UserId.Value);
            if (user == null)
            {
                return BadRequest(new { message = "المستخدم غير موجود" });
            }

            // Populate customer info from User profile
            order.CustomerName = !string.IsNullOrEmpty(user.FullName) ? user.FullName : user.Username;
            order.Email = user.Email;
            order.Phone = user.Phone;

            UserAddress address = null;
            if (order.AddressId.HasValue && order.AddressId.Value > 0)
            {
                address = await _context.UserAddresses.FindAsync(order.AddressId.Value);
            }
            else
            {
                address = await _context.UserAddresses.FirstOrDefaultAsync(a => a.UserId == order.UserId.Value && a.IsDefault);
                if (address == null)
                {
                    address = await _context.UserAddresses.FirstOrDefaultAsync(a => a.UserId == order.UserId.Value);
                }
            }

            if (address != null)
            {
                order.AddressId = address.Id;
                order.Address = address.Address;
                order.City = address.City;
            }
            else
            {
                return BadRequest(new { message = "يجب اضافة عنوان اولا" });
            }

            foreach (var itemDto in createOrderDto.OrderItems)
            {
                var product = await _context.Products.FindAsync(itemDto.ProductId);
                if (product == null)
                {
                    return BadRequest($"Product with ID {itemDto.ProductId} not found.");
                }

                if (product.StockQuantity < itemDto.Quantity)
                {
                    return BadRequest($"Product {product.NameEn} is out of stock or insufficient quantity.");
                }

                var orderItem = new OrderItem
                {
                    ProductId = product.Id,
                    Quantity = itemDto.Quantity,
                    UnitPrice = product.Price,
                    TotalPrice = product.Price * itemDto.Quantity
                };

                order.OrderItems.Add(orderItem);
                order.TotalAmount += orderItem.TotalPrice;

                // Update stock
                product.StockQuantity -= itemDto.Quantity;
            }

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            var paymentUrl = (string)null;

            if (!string.IsNullOrEmpty(order.PaymentMethod) && order.PaymentMethod.ToLower() == "credit")
            {
                try
                {
                    var token = await _paymobService.GetAuthTokenAsync();
                    var paymobOrderId = await _paymobService.RegisterOrderAsync(token, order.TotalAmount);
                    
                    var billingData = new PaymobBillingData
                    {
                        Email = !string.IsNullOrEmpty(order.Email) ? order.Email : "customer@example.com",
                        FirstName = !string.IsNullOrEmpty(order.CustomerName) ? order.CustomerName.Split(' ')[0] : "Customer",
                        LastName = (order.CustomerName != null && order.CustomerName.Contains(' ')) ? order.CustomerName.Split(' ')[1] : "Fasila",
                        PhoneNumber = !string.IsNullOrEmpty(order.Phone) ? order.Phone : "01000000000",
                        Street = !string.IsNullOrEmpty(order.Address) ? order.Address : "NA",
                        City = !string.IsNullOrEmpty(order.City) ? order.City : "Cairo"
                    };

                    var paymentToken = await _paymobService.GetPaymentKeyAsync(token, paymobOrderId, order.TotalAmount, billingData);
                    
                    var iframeIdStr = _configuration["Paymob:IframeId"];
                    if (!string.IsNullOrEmpty(iframeIdStr) && iframeIdStr != "YOUR_TEST_IFRAME_ID" && int.TryParse(iframeIdStr, out var iframeId))
                    {
                        paymentUrl = $"https://accept.paymob.com/api/acceptance/iframes/{iframeId}?payment_token={paymentToken}";
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Payment initiation failed: {ex.Message}");
                }
            }

            return Ok(new { paymentUrl });
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<OrderDto>> GetOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                        .ThenInclude(p => p.ProductImages)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
            {
                return NotFound();
            }

            return _mapper.Map<OrderDto>(order);
        }
        
        [HttpGet]
        public async Task<ActionResult<IEnumerable<OrderDto>>> GetOrders([FromQuery] int? userId)
        {
            var query = _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                        .ThenInclude(p => p.ProductImages)
                .AsQueryable();

            if (userId.HasValue && userId.Value > 0)
                query = query.Where(o => o.UserId == userId.Value);

            var orders = await query
                .OrderByDescending(o => o.CreatedAt)
                .ToListAsync();

            return Ok(_mapper.Map<IEnumerable<OrderDto>>(orders));
        }

        [HttpGet("count")]
        public async Task<ActionResult<int>> GetOrderCount([FromQuery] int? userId)
        {
            var query = _context.Orders
                .Include(o => o.OrderItems)
                .AsQueryable();
            var count = 0;
            if (userId.HasValue && userId.Value > 0)
                count = query.Where(o => o.UserId == userId.Value).Count();

        
            return Ok(count);
        }

        [HttpPost("{id}/initiate-payment")]
        public async Task<ActionResult<InitiatePaymentResponse>> InitiatePayment(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null) return NotFound("Order not found");

            try
            {
                var token = await _paymobService.GetAuthTokenAsync();
                var paymobOrderId = await _paymobService.RegisterOrderAsync(token, order.TotalAmount);
                
                var billingData = new PaymobBillingData
                {
                    Email = !string.IsNullOrEmpty(order.Email) ? order.Email : "customer@example.com",
                    FirstName = !string.IsNullOrEmpty(order.CustomerName) ? order.CustomerName.Split(' ')[0] : "Customer",
                    LastName = (order.CustomerName != null && order.CustomerName.Contains(' ')) ? order.CustomerName.Split(' ')[1] : "Fasila",
                    PhoneNumber = !string.IsNullOrEmpty(order.Phone) ? order.Phone : "01000000000",
                    Street = !string.IsNullOrEmpty(order.Address) ? order.Address : "NA",
                    City = !string.IsNullOrEmpty(order.City) ? order.City : "Cairo"
                };

                var paymentToken = await _paymobService.GetPaymentKeyAsync(token, paymobOrderId, order.TotalAmount, billingData);

                var iframeIdStr = _configuration["Paymob:IframeId"];
                if (string.IsNullOrEmpty(iframeIdStr) || iframeIdStr == "YOUR_TEST_IFRAME_ID")
                {
                    return BadRequest("Payment initiation failed: Paymob IframeId is not configured.");
                }

                if (!int.TryParse(iframeIdStr, out var iframeId))
                {
                    return BadRequest("Payment initiation failed: Paymob IframeId must be a valid number.");
                }

                var paymentUrl = $"https://accept.paymob.com/api/acceptance/iframes/{iframeId}?payment_token={paymentToken}";

                return Ok(new InitiatePaymentResponse
                {
                    PaymentToken = paymentToken,
                    IframeId = iframeId,
                    PaymentUrl = paymentUrl
                });
            }
            catch (Exception ex)
            {
                return BadRequest($"Payment initiation failed: {ex.Message}");
            }
        }

        [HttpGet("{id}/payment-url")]
        public async Task<ActionResult> GetPaymentUrl(int id)
        {
            var actionResult = await InitiatePayment(id);
            if (actionResult.Result is OkObjectResult okResult && okResult.Value is InitiatePaymentResponse response)
            {
                return Ok(new { url = response.PaymentUrl });
            }
            
            return actionResult.Result ?? BadRequest("Failed to get payment link.");
        }

        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateOrderStatus(int id, [FromBody] string status)
        {
            if (!Enum.TryParse<OrderStatus>(status, true, out var orderStatus))
            {
                return BadRequest("Invalid order status.");
            }

            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.Id == id);
            
            if (order == null) return NotFound("Order not found");

            // Handle stock when cancelling or un-cancelling
            if (orderStatus == OrderStatus.Cancelled && order.Status != OrderStatus.Cancelled)
            {
                foreach (var item in order.OrderItems)
                {
                    if (item.Product != null) item.Product.StockQuantity += item.Quantity;
                }
            }
            else if (order.Status == OrderStatus.Cancelled && orderStatus != OrderStatus.Cancelled)
            {
                foreach (var item in order.OrderItems)
                {
                    if (item.Product != null) item.Product.StockQuantity -= item.Quantity;
                }
            }

            order.Status = orderStatus;
            order.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("{id}/cancel")]
        public async Task<IActionResult> CancelOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null) return NotFound("الطلب غير موجود");

            if (order.Status == OrderStatus.Cancelled)
            {
                return BadRequest("الطلب ملغي بالفعل");
            }

            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier)
                              ?? User.FindFirstValue("sub")
                              ?? User.FindFirstValue("nameid")
                              ?? User.Identity?.Name;

            if (!User.IsInRole("Admin") && !string.IsNullOrEmpty(userIdClaim))
            {
                if (int.TryParse(userIdClaim, out int currentUserId))
                {
                    if (order.UserId != currentUserId)
                        return Forbid();
                }
                else
                {
                    var u = await _context.Users.FirstOrDefaultAsync(x => x.Username == userIdClaim || x.Email == userIdClaim);
                    if (u == null || order.UserId != u.Id)
                        return Forbid();
                }
            }

            foreach (var item in order.OrderItems)
            {
                if (item.Product != null)
                {
                    item.Product.StockQuantity += item.Quantity;
                }
            }

            order.Status = OrderStatus.Cancelled;
            order.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { message = "تم إلغاء الطلب بنجاح" });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null) return NotFound("Order not found");

            _context.Orders.Remove(order);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
