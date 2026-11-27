namespace HelpDesk.ViewModels;

/// <summary>
/// Simple label/value pair used by the dashboard Chart.js charts.
/// </summary>
public class ChartDataPoint
{
    public string Label { get; set; } = string.Empty;

    public int Value { get; set; }
}
