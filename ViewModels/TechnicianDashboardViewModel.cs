using HelpDesk.Models;

namespace HelpDesk.ViewModels;

public class TechnicianDashboardViewModel
{
    public int TotalAssigned { get; set; }
    public int EnCours { get; set; }
    public int Resolue { get; set; }
    public int PasDeSolution { get; set; }
    public int Available { get; set; }

    public double AverageRating { get; set; }
    public int RatedCount { get; set; }
    public int RoundedAverageRating => (int)Math.Round(AverageRating, MidpointRounding.AwayFromZero);

    public List<Reclamation> RecentComplaints { get; set; } = new();
    public List<TechnicianFeedbackViewModel> RecentFeedback { get; set; } = new();

    // Chart.js bar: resolved complaints per month/year for the logged-in technician.
    public List<ChartDataPoint> MonthlyResolvedChartData { get; set; } = new();
}
