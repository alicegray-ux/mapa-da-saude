namespace MapaDaSaude.Api.Models;

public record Address(string Cep, string Logradouro, string Bairro, string Localidade, string Uf);
public record Position(double Latitude, double Longitude, string Source);
public record LocationResult(Address Address, Position? Position, string? Warning);
public sealed class LookupException(int statusCode, string message) : Exception(message)
{
    public int StatusCode { get; } = statusCode;
}
