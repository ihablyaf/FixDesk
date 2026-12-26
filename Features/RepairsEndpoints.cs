public static class RepairsEndpoints
{
    public static void MapRepairs(this WebApplication app)
    {
        app.MapGet("/api/jobs", (RepairStore store, string? q, string? status) =>
            store.Jobs.Where(j => (string.IsNullOrWhiteSpace(q) || $"{j.CustomerName} {j.Device} {j.Brand} {j.Issue} {j.Id}".Contains(q, StringComparison.OrdinalIgnoreCase)) &&
                (string.IsNullOrWhiteSpace(status) || status == "All" || j.Status.ToString() == status)).OrderByDescending(j => j.CreatedAt));
        app.MapGet("/api/jobs/{id:guid}", (Guid id, RepairStore store) => store.Jobs.FirstOrDefault(j => j.Id == id) is { } job ? Results.Ok(job) : Results.NotFound());
        app.MapGet("/api/jobs/{id:guid}/invoice", IResult (Guid id, RepairStore store) =>
        {
            var job = store.Jobs.FirstOrDefault(j => j.Id == id);
            if (job is null) return Results.NotFound();
            return Results.Ok(new InvoiceView(
                $"INV-{job.Id.ToString("N")[..8].ToUpperInvariant()}", job,
                job.Total, Math.Max(0, job.Total - job.AmountPaid), job.AmountPaid >= job.Total));
        });
        app.MapPost("/api/jobs", (RepairJob input, RepairStore store) =>
        {
            var saved = store.SaveJob(input, null, out var error);
            return error is not null ? Results.BadRequest(new { error }) : Results.Created($"/api/jobs/{saved!.Id}", saved);
        });
        app.MapPut("/api/jobs/{id:guid}", (Guid id, RepairJob input, RepairStore store) =>
        {
            var saved = store.SaveJob(input, id, out var error);
            if (error == "Repair job not found.") return Results.NotFound();
            return error is not null ? Results.BadRequest(new { error }) : Results.Ok(saved);
        });
        app.MapDelete("/api/jobs/{id:guid}", (Guid id, RepairStore store) =>
        {
            if (!store.DeleteJob(id)) return Results.NotFound();
            return Results.NoContent();
        });
    }
}
