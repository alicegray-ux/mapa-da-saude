# Backend de localização

API C# / ASP.NET Core Minimal API, .NET 10. Sem pacotes NuGet externos, banco de dados ou contas nesta etapa.

## Executar

Na raiz do repositório:

```sh
dotnet run --project backend/MapaDaSaude.Api
```

Em outro terminal, execute `npm run dev`. No PowerShell, se `npm.ps1` estiver bloqueado, use `npm.cmd run dev` (não é necessário alterar a política de segurança).

A API escuta em `http://localhost:5080`. O Vite encaminha `/api` para esse endereço. O frontend permanece em sua porta habitual, informada pelo Vite.

## Rotas

| Rota GET | Comportamento |
|---|---|
| `/api/health` | Retorna `{"status":"ok"}`. Não consulta provedores. |
| `/api/localizacao/cep/27215010` | Consulta endereço e coordenadas aproximadas no BrasilAPI CEP v2. Aceita também `27215-010`. |

A resposta mantém `address`, `position` (objeto ou `null`) e `warning`. Endereço válido sem coordenadas retorna 200; o mapa mostra apenas a região, sem marcador. Formato inválido retorna 400, CEP inexistente 404, município fora de Volta Redonda/RJ 422, falha externa 502, provedor ocupado 503 e tempo limite 504. Excesso de consultas simultâneas à API retorna 429.

## Organização e limites

- `MapaDaSaude.Api/Program.cs`: composição dos serviços, CORS, limite de concorrência e rotas.
- `Models/Address.cs`: contratos de resposta e erro de consulta.
- `Services/BrasilApiService.cs`: validação, chamada HTTP, tratamento das coordenadas e cache.
- `MapaDaSaude.Checks/`: verificações executáveis com respostas simuladas, sem biblioteca de testes adicional.

O backend faz uma chamada ao BrasilAPI por consulta não armazenada no cache. Não integra diretamente ViaCEP ou Nominatim. O provedor pode usar suas próprias fontes internas. A substituição do ViaCEP previsto no TCC foi solicitada durante a implementação.

Cache em memória com até 1.000 entradas: 24 horas quando há coordenadas, 10 minutos quando não há. Limite de oito consultas concorrentes, sem fila; timeout externo de oito segundos. Reiniciar o processo elimina o cache. Não há armazenamento de nome, número de imóvel, conta ou histórico de visitante. CEPs consultados e respostas postais ficam temporariamente no cache compartilhado. Os logs padrão de requisições HTTP foram reduzidos para evitar registrar o CEP no caminho.

As coordenadas podem representar uma rua, bairro ou referência municipal. Não garantem a posição exata, não calculam rotas e não comprovam o endereço das unidades. O frontend mantém a lista de unidades sintéticas e não as desenha no mapa real.

## Verificar

```sh
dotnet build backend/MapaDaSaude.Checks
dotnet run --project backend/MapaDaSaude.Checks
npm run build
```

As verificações cobrem formato, município, eixos, coordenadas numéricas/textuais, valores ausentes/inválidos, cache e respostas 404/429 do provedor. São determinísticas e não precisam da rede para consultar CEPs.

Na integração local, foram observados HTTP 200 para `27215010` (Travessa Bernardino Valim, Aterrado), 400 para `123`, 404 para `00000000` e 422 para `01001000`. Resultados de provedores externos podem mudar.

## Hospedagem

GitHub Pages serve somente arquivos estáticos; ele não executa esta API C#. Sem `VITE_API_URL`, o build do frontend consulta o BrasilAPI diretamente pelo navegador. A API C# continua disponível no desenvolvimento e pode ser hospedada opcionalmente, com HTTPS. Para usá-la no site publicado, configure antes do build do frontend:

```text
VITE_API_URL=https://endereco-publico-da-api
```

No backend, configure `AllowedOrigins__0` com a origem exata do frontend (por exemplo, `https://alicegray-ux.github.io`, sem caminho) e `ASPNETCORE_URLS` com o endereço de escuta exigido pela hospedagem. Não coloque segredos nas variáveis `VITE_*`, que são públicas. Hospedagem externa ainda não foi provisionada.

Os serviços são gratuitos para a integração proposta, mas disponibilidade e limites pertencem aos provedores. O mapa usa carregamento normal do navegador, atribuição visível e nenhum download em massa/offline.

Referências: [BrasilAPI CEP v2](https://brasilapi.com.br/docs#tag/CEP-V2), [política dos tiles OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/), [direitos e atribuição OSM](https://www.openstreetmap.org/copyright).

## Atualização CNES e precisão

A versão atual substitui a lista sintética por uma seleção versionada de 50 unidades reais. `GET /api/unidades` retorna essa cópia, também incluída no frontend. O arquivo é copiado para a distribuição da API; atualize com `node scripts/import-cnes.mjs`, revise e compile novamente. Fontes e critérios estão no README principal e no JSON.

O centro municipal retornado pelo BrasilAPI (-22.52306, -44.10417) é descartado: não localiza a rua do CEP. Sem coordenadas específicas, a resposta mantém o endereço e `position: null`. Valores fora do envelope regional também são descartados. Essa checagem não comprova precisão do imóvel nem substitui limite municipal oficial. A localização opcional do navegador permanece no frontend. As descrições de registros sintéticos acima correspondem à versão anterior.
