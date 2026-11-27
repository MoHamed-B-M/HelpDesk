namespace HelpDesk.ViewModels;

public class TechnicianFeedbackViewModel
{
    public int ReclamationId { get; set; }
    public string ReclamationCode { get; set; } = string.Empty;
    public string UserName { get; set; } = string.Empty;
    public int Rating { get; set; }
    public string? Comment { get; set; }
    public DateTime? RatedAt { get; set; }
}
