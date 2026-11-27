using Microsoft.AspNetCore.Identity;

namespace HelpDesk.Models;

public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;

    public string Role { get; set; } = "Utilisateur";

    public double AverageRating { get; set; } = 0;

    public ICollection<Reclamation> CreatedReclamations { get; set; } = new List<Reclamation>();

    public ICollection<Reclamation> AssignedReclamations { get; set; } = new List<Reclamation>();
}
