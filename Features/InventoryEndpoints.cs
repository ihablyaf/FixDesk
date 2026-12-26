public static class InventoryEndpoints
{
    public static void MapInventory(this WebApplication app)
    {
        app.MapGet("/api/parts", (RepairStore store, string? q) => store.Parts
            .Where(p => string.IsNullOrWhiteSpace(q) || $"{p.Name} {p.Sku} {p.Category}".Contains(q, StringComparison.OrdinalIgnoreCase))
            .OrderBy(p => p.Name));
        app.MapPost("/api/parts", async (Part input, RepairStore store) =>
        {
            var error = RepairValidation.ValidatePart(input);
            if (error is not null) return Results.BadRequest(new { error });
            input.Id = Guid.NewGuid(); store.Parts.Add(input); await store.SavePartsAsync(); return Results.Created($"/api/parts/{input.Id}", input);
        });
        app.MapPut("/api/parts/{id:guid}", async (Guid id, Part input, RepairStore store) =>
        {
            var existing = store.Parts.FirstOrDefault(p => p.Id == id);
            if (existing is null) return Results.NotFound();
            var error = RepairValidation.ValidatePart(input);
            if (error is not null) return Results.BadRequest(new { error });
            input.Id = id; store.Parts[store.Parts.IndexOf(existing)] = input; await store.SavePartsAsync(); return Results.Ok(input);
        });
        app.MapDelete("/api/parts/{id:guid}", (Guid id, RepairStore store) =>
        {
            var result = store.DeletePart(id);
            return result switch { null => Results.NoContent(), "Part is used by a repair job." => Results.Conflict(new { error = result }), _ => Results.NotFound() };
        });
    }
}
