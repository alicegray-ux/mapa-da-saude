using System.Globalization;
using System.Net;
using System.Text.Json;
using System.Text.RegularExpressions;
using MapaDaSaude.Api.Models;
using Microsoft.Extensions.Caching.Memory;

namespace MapaDaSaude.Api.Services;

public sealed class BrasilApiService(HttpClient client, IMemoryCache cache)
{
    public static string Normalize(string cep)
    {
        if (!Regex.IsMatch(cep, @"^[0-9]{5}-?[0-9]{3}$", RegexOptions.CultureInvariant))
            throw new LookupException(400, "Informe um CEP com oito dígitos.");
        return cep.Replace("-", "");
    }

    public async Task<LocationResult> FindAsync(string cep, CancellationToken ct)
    {
        cep = Normalize(cep);
        if (cache.TryGetValue<LocationResult>("cep:" + cep, out var cached)) return cached!;
        using var response = await client.GetAsync($"api/cep/v2/{cep}", ct);
        if (response.StatusCode == HttpStatusCode.NotFound)
            throw new LookupException(404, "CEP não encontrado. Confira os números ou preencha o endereço manualmente.");
        if (response.StatusCode == HttpStatusCode.TooManyRequests)
            throw new LookupException(503, "O serviço de CEP está ocupado. Aguarde um pouco e tente novamente.");
        response.EnsureSuccessStatusCode();
        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync(ct));
        var result = Parse(json.RootElement);
        cache.Set("cep:" + cep, result, new MemoryCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = result.Position is null ? TimeSpan.FromMinutes(10) : TimeSpan.FromHours(24),
            Size = 1
        });
        return result;
    }

    public static LocationResult Parse(JsonElement root)
    {
        string Read(string name) => root.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() ?? "" : "";
        var city = Read("city");
        var state = Read("state");
        if (string.IsNullOrWhiteSpace(city) || string.IsNullOrWhiteSpace(state) || !Regex.IsMatch(Read("cep"), @"^[0-9]{8}$"))
            throw new HttpRequestException("Resposta postal incompleta.");
        if (!city.Equals("Volta Redonda", StringComparison.OrdinalIgnoreCase) || state != "RJ")
            throw new LookupException(422, "Esta busca atende apenas CEPs de Volta Redonda – RJ.");
        var address = new Address(Read("cep"), Read("street"), Read("neighborhood"), city, state);
        Position? position = null;
        if (root.TryGetProperty("location", out var location) && location.ValueKind == JsonValueKind.Object &&
            location.TryGetProperty("coordinates", out var coordinates) && coordinates.ValueKind == JsonValueKind.Object &&
            TryCoordinate(coordinates, "latitude", out var latitude) && TryCoordinate(coordinates, "longitude", out var longitude) &&
            latitude is >= -22.7 and <= -22.3 && longitude is >= -44.25 and <= -43.9)
            position = new Position(latitude, longitude, "BrasilAPI CEP v2 / OpenStreetMap");
        // O CEP v2 pode devolver o centro municipal como fallback, sem precisão de rua.
        if (position is not null && Math.Abs(position.Latitude - (-22.52306)) < 0.00002 &&
            Math.Abs(position.Longitude - (-44.10417)) < 0.00002)
            position = null;
        return new LocationResult(address, position, position is null
            ? "Endereço encontrado, mas sem coordenadas específicas confiáveis: o provedor pode retornar apenas o centro da cidade. O mapa mostra a região, sem marcador do CEP. Use a localização do dispositivo para obter sua posição."
            : "Localização aproximada do CEP; não representa o imóvel nem um trajeto.");
    }

    private static bool TryCoordinate(JsonElement coordinates, string name, out double value)
    {
        value = 0;
        if (!coordinates.TryGetProperty(name, out var element)) return false;
        return (element.ValueKind == JsonValueKind.Number ? element.TryGetDouble(out value) :
            element.ValueKind == JsonValueKind.String && double.TryParse(element.GetString(), NumberStyles.Float, CultureInfo.InvariantCulture, out value)) && double.IsFinite(value);
    }
}
