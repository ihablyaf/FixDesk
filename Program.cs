using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);
builder.Services.ConfigureHttpJsonOptions(o => o.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddSingleton<RepairStore>();
var app = builder.Build();
app.UseDefaultFiles();
app.UseStaticFiles();

app.MapOverview();
app.MapRepairs();
app.MapInventory();

app.Run();
