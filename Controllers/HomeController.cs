using System.Diagnostics;
using HelpDesk.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HelpDesk.Controllers;

public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;

    public HomeController(ILogger<HomeController> logger)
    {
        _logger = logger;
    }

    // Public landing page — never redirect anonymous visitors to a role dashboard.
    [AllowAnonymous]
    [HttpGet]
    public IActionResult Index()
    {
        return View();
    }

    public IActionResult Privacy()
    {
        return View();
    }

    // Anciennes routes conservées pour compatibilité : elles pointent vers les nouveaux contrôleurs de rôle.
    [Authorize(Roles = "Utilisateur")]
    public IActionResult UserDashboard()
    {
        return RedirectToAction("Dashboard", "User");
    }

    [Authorize(Roles = "Technicien")]
    public IActionResult TechnicianDashboard()
    {
        return RedirectToAction("Dashboard", "Technician");
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
