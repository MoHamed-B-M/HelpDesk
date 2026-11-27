using HelpDesk.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace HelpDesk.Data;

public static class IdentitySeeder
{
    private static readonly string[] Roles = { "Admin", "Technicien", "Utilisateur" };

    private const string AdminEmail = "admin@helpdesk.com";
    private const string AdminPassword = "Admin@123";
    private const string AdminFullName = "Administrateur";

    public static async Task SeedAsync(IServiceProvider services)
    {
        var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();
        var configuration = services.GetRequiredService<IConfiguration>();

        foreach (var role in Roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }

        // Default administrator account (created only if missing).
        await SeedUserAsync(userManager, AdminEmail, AdminPassword, AdminFullName, "Admin");

        // Demo users are read from configuration (appsettings.Development.json).
        foreach (var role in new[] { "Utilisateur", "Technicien" })
        {
            await SeedUserAsync(userManager, configuration, role);
        }
    }

    private static async Task SeedUserAsync(
        UserManager<ApplicationUser> userManager,
        IConfiguration configuration,
        string role)
    {
        var email = configuration[$"SeedUsers:{role}:Email"];
        var password = configuration[$"SeedUsers:{role}:Password"];
        var fullName = configuration[$"SeedUsers:{role}:FullName"] ?? role;

        await SeedUserAsync(userManager, email, password, fullName, role);
    }

    private static async Task SeedUserAsync(
        UserManager<ApplicationUser> userManager,
        string? email,
        string? password,
        string fullName,
        string role)
    {
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
        {
            return;
        }

        var existing = await userManager.FindByEmailAsync(email);
        if (existing is not null)
        {
            if (!await userManager.IsInRoleAsync(existing, role))
            {
                await userManager.AddToRoleAsync(existing, role);
            }

            return;
        }

        var user = new ApplicationUser
        {
            UserName = email,
            Email = email,
            EmailConfirmed = true,
            FullName = fullName,
            Role = role
        };

        var result = await userManager.CreateAsync(user, password);
        if (result.Succeeded)
        {
            await userManager.AddToRoleAsync(user, role);
        }
    }
}
