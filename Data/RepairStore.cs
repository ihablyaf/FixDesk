using System.Text.Json;

public sealed class RepairStore
{
    private readonly object _gate = new();
    private readonly string _path;
    private readonly string _partsPath;
    private readonly string _profilePath;
    public List<RepairJob> Jobs { get; }
    public List<Part> Parts { get; }
    public ShopProfile Profile { get; set; }
    public RepairStore(IWebHostEnvironment environment)
    {
        _path = Path.Combine(environment.ContentRootPath, "App_Data", "jobs.json");
        _partsPath = Path.Combine(environment.ContentRootPath, "App_Data", "parts.json");
        _profilePath = Path.Combine(environment.ContentRootPath, "App_Data", "profile.json");
        Directory.CreateDirectory(Path.GetDirectoryName(_path)!);
        Jobs = File.Exists(_path) ? JsonSerializer.Deserialize<List<RepairJob>>(File.ReadAllText(_path)) ?? [] : [];
        Parts = File.Exists(_partsPath) ? JsonSerializer.Deserialize<List<Part>>(File.ReadAllText(_partsPath)) ?? [] : [];
        Profile = File.Exists(_profilePath) ? JsonSerializer.Deserialize<ShopProfile>(File.ReadAllText(_profilePath)) ?? new() : new();
    }
    public async Task SaveAsync() => await File.WriteAllTextAsync(_path, JsonSerializer.Serialize(Jobs, new JsonSerializerOptions { WriteIndented = true }));
    public async Task SavePartsAsync() => await File.WriteAllTextAsync(_partsPath, JsonSerializer.Serialize(Parts, new JsonSerializerOptions { WriteIndented = true }));
    public async Task SaveProfileAsync() => await File.WriteAllTextAsync(_profilePath, JsonSerializer.Serialize(Profile, new JsonSerializerOptions { WriteIndented = true }));

    public RepairJob? SaveJob(RepairJob input, Guid? id, out string? error)
    {
        lock (_gate)
        {
            error = null;
            var existing = id is null ? null : Jobs.FirstOrDefault(j => j.Id == id);
            if (id is not null && existing is null) { error = "Repair job not found."; return null; }
            input.UsedParts ??= [];
            error = RepairValidation.Validate(input);
            if (error is not null) return null;
            var oldParts = existing?.UsedParts ?? [];
            var alreadyRepaired = existing?.Status is RepairStatus.ReadyForPickup or RepairStatus.Completed;
            if (alreadyRepaired && !SameParts(oldParts, input.UsedParts))
            { error = "Parts cannot be changed after a repair is ready for pickup."; return null; }
            var normalized = new List<UsedPart>();
            foreach (var requested in input.UsedParts)
            {
                var part = Parts.FirstOrDefault(p => p.Id == requested.PartId);
                if (part is null) { error = "One of the selected parts no longer exists."; return null; }
                var previouslyAllocated = oldParts.Where(p => p.PartId == part.Id).Sum(p => p.Quantity);
                if (requested.Quantity > part.Quantity + previouslyAllocated)
                { error = $"Not enough stock for {part.Name}. Available: {part.Quantity + previouslyAllocated}."; return null; }
                normalized.Add(new UsedPart { PartId = part.Id, Name = part.Name, Quantity = requested.Quantity, UnitPrice = part.SalePrice });
            }
            input.UsedParts = normalized;
            if (input.AmountPaid > input.Total) { error = "Amount paid cannot exceed the job total."; return null; }
            var now = DateTimeOffset.Now;
            input.Id = id ?? Guid.NewGuid();
            input.CreatedAt = existing?.CreatedAt ?? now;
            input.UpdatedAt = now;
            foreach (var part in Parts)
            {
                var before = oldParts.Where(p => p.PartId == part.Id).Sum(p => p.Quantity);
                var after = normalized.Where(p => p.PartId == part.Id).Sum(p => p.Quantity);
                part.Quantity += before - after;
            }
            if (existing is null) Jobs.Add(input);
            else Jobs[Jobs.IndexOf(existing)] = input;
            SaveAsync().GetAwaiter().GetResult();
            SavePartsAsync().GetAwaiter().GetResult();
            return input;
        }
    }

    public bool DeleteJob(Guid id)
    {
        lock (_gate)
        {
            var job = Jobs.FirstOrDefault(j => j.Id == id);
            if (job is null) return false;
            foreach (var used in job.Status is RepairStatus.ReadyForPickup or RepairStatus.Completed ? [] : job.UsedParts)
            {
                var part = Parts.FirstOrDefault(p => p.Id == used.PartId);
                if (part is not null) part.Quantity += used.Quantity;
            }
            Jobs.Remove(job);
            SaveAsync().GetAwaiter().GetResult(); SavePartsAsync().GetAwaiter().GetResult();
            return true;
        }
    }

    public string? DeletePart(Guid id)
    {
        lock (_gate)
        {
            var part = Parts.FirstOrDefault(p => p.Id == id);
            if (part is null) return "Part not found.";
            if (Jobs.Any(j => j.UsedParts.Any(u => u.PartId == id))) return "Part is used by a repair job.";
            Parts.Remove(part); SavePartsAsync().GetAwaiter().GetResult(); return null;
        }
    }

    private static bool SameParts(List<UsedPart> left, List<UsedPart> right) =>
        left.Count == right.Count && left.OrderBy(p => p.PartId).Zip(right.OrderBy(p => p.PartId))
            .All(pair => pair.First.PartId == pair.Second.PartId && pair.First.Quantity == pair.Second.Quantity);
}
