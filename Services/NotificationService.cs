using HelpDesk.Data;
using HelpDesk.Hubs;
using HelpDesk.Models;
using Microsoft.AspNetCore.SignalR;

namespace HelpDesk.Services;

public interface INotificationService
{
    Task SendNotificationAsync(string userId, string message, string link);
}

public class NotificationService : INotificationService
{
    private readonly AppDbContext _context;
    private readonly IHubContext<NotificationHub> _hubContext;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(
        AppDbContext context,
        IHubContext<NotificationHub> hubContext,
        ILogger<NotificationService> logger)
    {
        _context = context;
        _hubContext = hubContext;
        _logger = logger;
    }

    public async Task SendNotificationAsync(string userId, string message, string link)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            return;
        }

        var notification = new Notification
        {
            UserId = userId,
            Message = message.Trim(),
            Link = string.IsNullOrWhiteSpace(link) ? null : link.Trim(),
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();

        try
        {
            await _hubContext.Clients.User(userId).SendAsync("ReceiveNotification", new
            {
                id = notification.Id,
                message = notification.Message,
                link = notification.Link,
                createdAt = notification.CreatedAt,
                isRead = notification.IsRead
            });
        }
        catch (Exception exception)
        {
            // The notification is persisted; a temporarily disconnected client
            // must never break the business action that triggered it.
            _logger.LogWarning(
                exception,
                "Notification {NotificationId} was saved but could not be pushed to user {UserId}.",
                notification.Id,
                userId);
        }
    }
}
