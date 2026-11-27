using HelpDesk.Models;

namespace HelpDesk.ViewModels;

public class AdminDashboardViewModel
{
    public int TotalUsers { get; set; }
    public int TotalTechnicians { get; set; }
    public int TotalComplaints { get; set; }
    public int OpenComplaints { get; set; }

    public List<ApplicationUser> RecentUsers { get; set; } = new();
    public List<Reclamation> RecentComplaints { get; set; } = new();

    // Chart.js pie: complaint distribution by type across the whole platform.
    public List<ChartDataPoint> TypeChartData { get; set; } = new();
}
