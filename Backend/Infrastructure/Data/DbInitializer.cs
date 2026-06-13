using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Domain.Entities;
using Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Data
{
    public static class DbInitializer
    {
        public static async Task SeedAsync(ApplicationDbContext context, ILogger? logger = null)
        {
            try
            {
                var canConnect = await context.Database.CanConnectAsync();
                if (!canConnect)
                {
                    logger?.LogWarning("Database seeding skipped because the database connection is unavailable.");
                    return;
                }

                await context.Database.MigrateAsync();
            }
            catch (Exception ex)
            {
                logger?.LogWarning(ex, "Database seeding skipped because startup could not connect to the database.");
                return;
            }

            // Seed Users
            if (!await context.Users.AnyAsync())
            {
                var adminUser = new User
                {
                    Username = "admin",
                    Email = "admin@fasila.com",
                    IsEmailVerified = true,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("pass-1234"),
                    Role = UserRole.Admin,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };

                context.Users.Add(adminUser);
                await context.SaveChangesAsync();
            }
    
            // Seed Team Members
            if (!await context.TeamMembers.AnyAsync())
            {
                var teamMembers = new List<TeamMember>
                {
                };

                context.TeamMembers.AddRange(teamMembers);
                await context.SaveChangesAsync();
            }

            // Seed Newsletter Subscribers
            if (!await context.NewsletterSubscribers.AnyAsync())
            {
                var subscribers = new List<NewsletterSubscriber>
                {
                    new NewsletterSubscriber { Email = "farmer.john@example.com", IsActive = true, CreatedAt = DateTime.UtcNow.AddDays(-10) },
                    new NewsletterSubscriber { Email = "sarah.agriculture@test.com", IsActive = true, CreatedAt = DateTime.UtcNow.AddDays(-5) },
                    new NewsletterSubscriber { Email = "info@greenfarms.net", IsActive = true, CreatedAt = DateTime.UtcNow.AddDays(-2) }
                };

                context.NewsletterSubscribers.AddRange(subscribers);
                await context.SaveChangesAsync();
            }



        }
    }
}
