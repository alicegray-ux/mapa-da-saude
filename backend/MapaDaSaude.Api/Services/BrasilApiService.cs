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
            latitude is >= -90 and <= 90 && longitude is >= -180 and <= 180 && !(latitude == 0 && longitude == 0))
            position = new Position(latitude, longitude, "BrasilAPI CEP v2 / OpenStreetMap");
        return new LocationResult(address, position, position is null
            ? "Endereço encontrado, mas o BrasilAPI não retornou coordenadas válidas. O mapa mostra a região de Volta Redonda."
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
