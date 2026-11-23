using System.ComponentModel.DataAnnotations;

namespace HelpDesk.Models;

public class CorrectiveAction
{
    public int Id { get; set; }

    [Required]
    public string Description { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string ActionType { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public int ReclamationId { get; set; }
    public Reclamation Reclamation { get; set; } = null!;

    public string TechnicianId { get; set; } = string.Empty;
    public ApplicationUser Technician { get; set; } = null!;
}
