using System.ComponentModel.DataAnnotations;

namespace HelpDesk.ViewModels;

public class AddActionViewModel
{
    public int ReclamationId { get; set; }

    [Required(ErrorMessage = "La description est requise.")]
    [Display(Name = "Description")]
    [DataType(DataType.MultilineText)]
    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "Le type d'action est requis.")]
    [StringLength(100, ErrorMessage = "Le type d'action ne peut pas dépasser 100 caractères.")]
    [Display(Name = "Type d'action")]
    public string ActionType { get; set; } = string.Empty;
}
