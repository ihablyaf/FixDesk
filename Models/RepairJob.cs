public enum RepairStatus { Received, Diagnosing, WaitingForParts, InRepair, ReadyForPickup, Completed }
public sealed class RepairJob
{
    public Guid Id { get; set; }
    public string CustomerName { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Email { get; set; } = "";
    public string Device { get; set; } = "Laptop";
    public string Brand { get; set; } = "";
    public string Model { get; set; } = "";
    public string SerialNumber { get; set; } = "";
    public string Issue { get; set; } = "";
    public string Notes { get; set; } = "";
    public RepairStatus Status { get; set; } = RepairStatus.Received;
    public decimal Cost { get; set; }
    public decimal AmountPaid { get; set; }
    public List<UsedPart> UsedParts { get; set; } = [];
    [System.Text.Json.Serialization.JsonIgnore]
    public decimal Total => Cost + UsedParts.Sum(p => p.Quantity * p.UnitPrice);
    public DateTimeOffset? DueDate { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
}
public sealed class UsedPart
{
    public Guid PartId { get; set; }
    public string Name { get; set; } = "";
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
}
public sealed record InvoiceView(string InvoiceNumber, RepairJob Job, decimal Total, decimal BalanceDue, bool PaidInFull);
