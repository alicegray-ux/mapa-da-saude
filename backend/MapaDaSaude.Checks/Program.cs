using System.Net;
using System.Text.Json;
using MapaDaSaude.Api.Models;
using MapaDaSaude.Api.Services;
using Microsoft.Extensions.Caching.Memory;

var count = 0;
void Check(bool condition, string name)
{
    if (!condition) throw new Exception("Falhou: " + name);
    Console.WriteLine("OK: " + name); count++;
}
const string valid = """
{"cep":"27215010","state":"RJ","city":"Volta Redonda","street":"Rua de teste","neighborhood":"Centro","location":{"coordinates":{"latitude":"-22.5231","longitude":"-44.1042"}}}
""";
LocationResult Parse(string json) { using var doc = JsonDocument.Parse(json); return BrasilApiService.Parse(doc.RootElement); }
Check(BrasilApiService.Normalize("27215-010") == "27215010", "normaliza CEP com hífen");
foreach (var invalid in new[] { "", "123", "272150100", "27215A10", "２７２１５０１０" })
{
    try { BrasilApiService.Normalize(invalid); throw new Exception("CEP inválido aceito"); }
    catch (LookupException e) { Check(e.StatusCode == 400, "rejeita formato inválido"); }
}
Check(Parse(valid).Position is { Latitude: -22.5231, Longitude: -44.1042 }, "preserva latitude e longitude sem inverter eixos");
Check(Parse(valid.Replace("\"-22.5231\"", "-22.5231")).Position != null, "aceita coordenada numérica");
foreach (var coordinate in new[] { "null", "\"\"", "\"NaN\"", "\"Infinity\"", "91" })
    Check(Parse(valid.Replace("\"-22.5231\"", coordinate)).Position == null, "omite coordenada inválida: " + coordinate);
Check(Parse(valid.Replace("\"coordinates\":{\"latitude\":\"-22.5231\",\"longitude\":\"-44.1042\"}", "\"coordinates\":{}")).Position == null, "endereço funciona sem coordenadas");
try { Parse(valid.Replace("Volta Redonda", "São Paulo")); throw new Exception("Município externo aceito"); }
catch (LookupException e) { Check(e.StatusCode == 422, "restringe município"); }
Check(Parse(valid.Replace("-22.5231", "-22.52306").Replace("-44.1042", "-44.10417")).Position == null, "não marca centro municipal como CEP");
Check(Parse(valid.Replace("-44.1042", "-43.1")).Position == null, "omite coordenadas fora da região");
using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10 });
using var handler = new StubHandler(HttpStatusCode.OK, valid);
using var http = new HttpClient(handler) { BaseAddress = new Uri("https://example.test/") };
var service = new BrasilApiService(http, cache);
await service.FindAsync("27215010", default);
await service.FindAsync("27215-010", default);
Check(handler.Calls == 1, "cache evita nova chamada ao provedor");
foreach (var status in new[] { HttpStatusCode.NotFound, HttpStatusCode.TooManyRequests })
{
    using var errorHandler = new StubHandler(status, "{}");
    using var errorHttp = new HttpClient(errorHandler) { BaseAddress = new Uri("https://example.test/") };
    try { await new BrasilApiService(errorHttp, cache).FindAsync("27215011", default); throw new Exception("Erro externo ignorado"); }
    catch (LookupException e) { Check(e.StatusCode == (status == HttpStatusCode.NotFound ? 404 : 503), "trata HTTP " + (int)status); }
}
Console.WriteLine($"{count} verificações passaram.");

sealed class StubHandler(HttpStatusCode status, string body) : HttpMessageHandler
{
    public int Calls { get; private set; }
    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        Calls++;
        return Task.FromResult(new HttpResponseMessage(status) { Content = new StringContent(body) });
    }
}
