public static class RepairValidation
{
    public static string? Validate(RepairJob j)
    {
        if (string.IsNullOrWhiteSpace(j.CustomerName)) return "Customer name is required.";
        if (string.IsNullOrWhiteSpace(j.Device)) return "Device type is required.";
        if (string.IsNullOrWhiteSpace(j.Issue)) return "Problem description is required.";
        if (j.Cost < 0) return "Service cost cannot be negative.";
        if (j.AmountPaid < 0) return "Amount paid cannot be negative.";
        if (j.UsedParts.Any(p => p.Quantity < 1)) return "Part quantities must be at least one.";
        if (j.UsedParts.GroupBy(p => p.PartId).Any(g => g.Count() > 1)) return "Add each part only once per repair job.";
        return null;
    }
    public static string? ValidatePart(Part p)
    {
        if (string.IsNullOrWhiteSpace(p.Name)) return "Part name is required.";
        if (p.Quantity < 0 || p.ReorderAt < 0 || p.UnitCost < 0 || p.SalePrice < 0) return "Quantity and prices cannot be negative.";
        return null;
    }
    public static string? ValidateProfile(ShopProfile p)
    {
        if (string.IsNullOrWhiteSpace(p.Name)) return "Shop name is required.";
        if (p.Name.Length > 80 || p.OwnerName.Length > 80 || p.Phone.Length > 40 || p.Email.Length > 120) return "Profile fields are too long.";
        if (p.Currency is not ("USD" or "MAD" or "EUR" or "GBP")) return "Choose USD, MAD, EUR, or GBP as the shop currency.";
        return null;
    }
}
