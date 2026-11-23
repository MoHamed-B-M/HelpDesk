using System.Diagnostics;
using HelpDesk.Data;
using HelpDesk.Models;
using HelpDesk.Models.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Controllers;

public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;
    private readonly AppDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public HomeController(
        ILogger<HomeController> logger,
        AppDbContext context,
        UserManager<ApplicationUser> userManager)
    {
        _logger = logger;
        _context = context;
        _userManager = userManager;
    }

    public IActionResult Index()
    {
        return View();
    }

    public IActionResult Privacy()
    {
        return View();
    }

    [Authorize(Roles = "Utilisateur")]
    public async Task<IActionResult> UserDashboard()
    {
        var userId = _userManager.GetUserId(User);
        var complaints = _context.Reclamations
            .AsNoTracking()
            .Where(r => r.UserId == userId);

        ViewBag.TotalReclamations = await complaints.CountAsync();
        ViewBag.InProgressReclamations = await complaints.CountAsync(
            r => r.Status == ReclamationStatus.EnCoursDeTraitement);
        ViewBag.ResolvedReclamations = await complaints.CountAsync(
            r => r.Status == ReclamationStatus.Resolue);
        ViewBag.PendingReclamations = await complaints.CountAsync(
            r => r.Status == ReclamationStatus.PasEncoreTraitee);

        var recentComplaints = await complaints
            .OrderByDescending(r => r.CreatedAt)
            .Take(5)
            .ToListAsync();

        return View(recentComplaints);
    }

    [Authorize(Roles = "Technicien")]
    public IActionResult TechnicianDashboard()
    {
        return View();
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
