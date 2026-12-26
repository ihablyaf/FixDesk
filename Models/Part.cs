public sealed class Part
{
    public Guid Id { get; set; }
    public string Name { get; set; } = "";
    public string Sku { get; set; } = "";
    public string Category { get; set; } = "General";
    public int Quantity { get; set; }
    public int ReorderAt { get; set; } = 2;
    public decimal UnitCost { get; set; }
    public decimal SalePrice { get; set; }
}
