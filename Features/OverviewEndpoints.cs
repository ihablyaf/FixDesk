public static class OverviewEndpoints
{
    public static void MapOverview(this WebApplication app)
    {
        app.MapGet("/api/profile", (RepairStore store) => store.Profile);
        app.MapPut("/api/profile", async (ShopProfile input, RepairStore store) =>
        {
            var error = RepairValidation.ValidateProfile(input);
            if (error is not null) return Results.BadRequest(new { error });
            store.Profile = input;
            await store.SaveProfileAsync();
            return Results.Ok(store.Profile);
        });

        app.MapGet("/api/customers", (RepairStore store, string? q) => store.Jobs
            .GroupBy(j => string.IsNullOrWhiteSpace(j.Phone) ? j.CustomerName.Trim().ToLowerInvariant() : j.Phone.Trim())
            .Select(g => new { Name = g.OrderByDescending(j => j.CreatedAt).First().CustomerName, Phone = g.First().Phone,
                Email = g.First().Email, Jobs = g.Count(), LastVisit = g.Max(j => j.CreatedAt), Devices = g.Select(j => j.Device).Distinct().ToArray() })
            .Where(c => string.IsNullOrWhiteSpace(q) || $"{c.Name} {c.Phone} {c.Email}".Contains(q, StringComparison.OrdinalIgnoreCase))
            .OrderBy(c => c.Name));

        app.MapGet("/api/stats", (RepairStore store) => new {
            Total = store.Jobs.Count, Active = store.Jobs.Count(j => j.Status is not (RepairStatus.ReadyForPickup or RepairStatus.Completed)),
            Ready = store.Jobs.Count(j => j.Status == RepairStatus.ReadyForPickup),
            Revenue = store.Jobs.Where(j => j.Status == RepairStatus.Completed).Sum(j => j.Total),
            Outstanding = store.Jobs.Sum(j => Math.Max(0, j.Total - j.AmountPaid)),
            Customers = store.Jobs.Select(j => string.IsNullOrWhiteSpace(j.Phone) ? j.CustomerName.Trim().ToLowerInvariant() : j.Phone.Trim()).Distinct().Count(),
            LowStock = store.Parts.Count(p => p.Quantity <= p.ReorderAt),
            Recent = store.Jobs.OrderByDescending(j => j.CreatedAt).Take(5)
        });
    }
}
