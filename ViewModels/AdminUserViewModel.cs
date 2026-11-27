using HelpDesk.Models;

namespace HelpDesk.ViewModels;

public class AdminUserViewModel
{
    public ApplicationUser User { get; set; } = null!;
    public string Role { get; set; } = string.Empty;
}
