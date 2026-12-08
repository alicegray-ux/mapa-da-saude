# Histórico

## CNES e correção de precisão — 2026-12-07

- Substitui registros fictícios por 50 unidades CNES com fontes e datas, incluindo três hospitais cruzados com fontes municipais de urgência.
- Descarta centro municipal retornado pelo BrasilAPI e coordenadas fora do envelope regional; não inventa localização para CEP sem posição específica.
- Desenha unidades e enquadra a seleção no mapa; calcula distância aproximada somente com coordenadas utilizáveis.
- Adiciona localização do navegador por ação explícita e permissão, importador CNES e verificação do cadastro.
- Expõe a base versionada em GET /api/unidades, também incluída no frontend.
- Compilação, 20 verificações da API, cadastro e HTTP aprovados. Validação visual e permissão no navegador pendentes.

## 1.1.0 — 2026-12-07

- Adiciona API C#/.NET 10 para BrasilAPI CEP v2, com validação de município, cache limitado, timeout e tratamento de falhas.
- Integra CEP real ao frontend e substitui mapa esquemático por React Leaflet/OpenStreetMap, carregado sob demanda.
- Trata coordenadas indisponíveis sem inventar marcadores nem posições para unidades sintéticas.
- Inclui 18 verificações automáticas do serviço, instruções de execução local e requisitos de hospedagem separada do backend.
- Compilação e consultas HTTP verificadas; validação visual pendente por indisponibilidade da ferramenta de navegador.

## 1.0.1 — 2026-12-07

- Corrige o foco no fechamento de diálogos e o descarte de escolhas ao pular uma pergunta.
- Identifica os filtros para tecnologia assistiva e usa o marcador do projeto como ícone.
- Gera em `docs/` a distribuição React 18 com Vite e registra as dependências no lockfile.
- Registra os testes funcionais em desktop e celular e o procedimento para GitHub Pages.

## 1.0.0 — 2026-12-07
- feat: implementa identidade Mapa da Saúde, busca direta e seis escolhas opcionais.
- feat: adiciona filtros, mapa esquemático, detalhes, modais e acessibilidade.
- docs: registra limitações e instruções de publicação.
