using HelpDesk.Models;

namespace HelpDesk.ViewModels;

public class TechnicianDetailsViewModel
{
    public Reclamation Complaint { get; set; } = null!;
    public AddActionViewModel AddAction { get; set; } = new();
}
