using System.ComponentModel.DataAnnotations;

namespace HelpDesk.ViewModels;

public class AdminEditUserViewModel
{
    public string Id { get; set; } = string.Empty;

    [Required(ErrorMessage = "Le nom complet est requis.")]
    [StringLength(100, ErrorMessage = "Le nom complet ne peut pas dépasser 100 caractères.")]
    [Display(Name = "Nom complet")]
    public string FullName { get; set; } = string.Empty;

    [Required(ErrorMessage = "L'email est requis.")]
    [EmailAddress(ErrorMessage = "Adresse email invalide.")]
    [Display(Name = "Email")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Le rôle est requis.")]
    [Display(Name = "Rôle")]
    public string Role { get; set; } = string.Empty;

    public List<string> AvailableRoles { get; set; } = new();
}
