using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace HelpDesk.Hubs;

[Authorize]
public class NotificationHub : Hub
{
    /// <summary>
    /// Sends a real-time notification to one connected user.
    /// Clients can only notify themselves; server code uses IHubContext directly.
    /// </summary>
    public async Task SendNotificationToUser(string userId, string message, string link)
    {
        if (string.IsNullOrWhiteSpace(userId)
            || !string.Equals(userId, Context.UserIdentifier, StringComparison.Ordinal))
        {
            throw new HubException("You can only send notifications to yourself.");
        }

        await Clients.User(userId).SendAsync("ReceiveNotification", new
        {
            id = 0,
            message = message.Trim(),
            link = string.IsNullOrWhiteSpace(link) ? null : link.Trim(),
            createdAt = DateTime.UtcNow,
            isRead = false
        });
    }
}

/// <summary>
/// Maps SignalR connection ids to the ASP.NET Identity user id claim.
/// This makes Clients.User(userId) work with ApplicationUser.Id values.
/// </summary>
public sealed class NameIdentifierUserIdProvider : IUserIdProvider
{
    public string? GetUserId(HubConnectionContext connection)
        => connection.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
}
