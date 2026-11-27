using HelpDesk.Models;

namespace HelpDesk.ViewModels;

public class UserDashboardViewModel
{
    public int Total { get; set; }
    public int PasEncoreTraitee { get; set; }
    public int EnCours { get; set; }
    public int Resolue { get; set; }
    public int PasDeSolution { get; set; }
    public int Approuvee { get; set; }
    public int Desapprouvee { get; set; }
    public int Cloturee { get; set; }

    public List<Reclamation> RecentComplaints { get; set; } = new();

    // Chart.js doughnut: complaint distribution by status for the logged-in user.
    public List<ChartDataPoint> StatusChartData { get; set; } = new();
}
