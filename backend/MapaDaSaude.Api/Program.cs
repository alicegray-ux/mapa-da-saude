using System.Text.Json;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using MapaDaSaude.Api.Models;
using MapaDaSaude.Api.Services;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddMemoryCache(options => options.SizeLimit = 1000);
builder.Services.AddHttpClient<BrasilApiService>(client =>
{
    client.BaseAddress = new Uri("https://brasilapi.com.br/");
    client.DefaultRequestHeaders.UserAgent.ParseAdd("MapaDaSaude/1.1 (+https://github.com/alicegray-ux/mapa-da-saude)");
    client.Timeout = TimeSpan.FromSeconds(8);
});
builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.WithOrigins(builder.Configuration.GetSection("AllowedOrigins").Get<string[]>() ?? [])
        .WithMethods("GET").AllowAnyHeader()));
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = 429;
    options.AddConcurrencyLimiter("lookup", limiter =>
    {
        limiter.PermitLimit = 8;
        limiter.QueueLimit = 0;
        limiter.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
    });
});
var app = builder.Build();
app.UseCors();
app.UseRateLimiter();
app.MapGet("/api/health", () => Results.Ok(new { status = "ok" }));
// Uma cópia pequena e versionada evita consultar toda a base federal em cada busca.
app.MapGet("/api/unidades", () => Results.File(Path.Combine(AppContext.BaseDirectory, "Data", "cnes-vr.json"), "application/json"));
app.MapGet("/api/localizacao/cep/{cep}", async (string cep, BrasilApiService postal, HttpContext context) =>
{
    context.Response.Headers.CacheControl = "no-store";
    try
    {
        return Results.Ok(await postal.FindAsync(cep, context.RequestAborted));
    }
    catch (LookupException ex) { return Results.Problem(statusCode: ex.StatusCode, detail: ex.Message); }
    catch (OperationCanceledException) { return Results.Problem(statusCode: 504, detail: "A consulta demorou demais. Tente novamente."); }
    catch (Exception ex) when (ex is HttpRequestException or JsonException or InvalidOperationException)
    { return Results.Problem(statusCode: 502, detail: "O serviço de localização está indisponível. Tente novamente ou informe o endereço manualmente."); }
}).RequireRateLimiting("lookup");
app.Run();
