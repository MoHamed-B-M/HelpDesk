using System.ComponentModel.DataAnnotations;
using HelpDesk.Models.Enums;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace HelpDesk.ViewModels;

public class ReclamationViewModel
{
    public int Id { get; set; }

    [BindNever]
    public string Code { get; set; } = string.Empty;

    [BindNever]
    public ReclamationStatus Status { get; set; }

    [Required(ErrorMessage = "Le titre est requis.")]
    [StringLength(200, ErrorMessage = "Le titre ne peut pas dépasser 200 caractères.")]
    [Display(Name = "Titre")]
    public string Titre { get; set; } = string.Empty;

    [Required(ErrorMessage = "Le type est requis.")]
    [StringLength(100, ErrorMessage = "Le type ne peut pas dépasser 100 caractères.")]
    [Display(Name = "Type")]
    public string Type { get; set; } = string.Empty;

    [Required(ErrorMessage = "La description est requise.")]
    [Display(Name = "Description")]
    [DataType(DataType.MultilineText)]
    public string Description { get; set; } = string.Empty;
}
