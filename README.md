# Mapa da Saúde

**Encontre saúde perto de você.**

**[Abrir o Mapa da Saúde](https://alicegray-ux.github.io/mapa-da-saude/)** · [Repositório público no GitHub](https://github.com/alicegray-ux/mapa-da-saude)

Protótipo acadêmico independente de plataforma web georreferenciada para localização de unidades que atendem pelo SUS no município de Volta Redonda (RJ). Desenvolvido para demonstrar a camada de apresentação do TCC; não tem vínculo institucional com o SUS nem fornece diagnóstico, triagem, classificação de risco ou recomendações clínicas.

![Página inicial](capturas/mapa_inicio.png)

## Atualização: CNES e precisão da localização

A seleção inicial contém **50 unidades reais: 46 UBS/UBSF, 1 UPA e 3 hospitais**. A cópia pequena em `src/data/cnes-vr.json` é usada pela interface e por `GET /api/unidades`. A API federal não é consultada a cada busca do visitante.

Critérios: município 330630, atendimento ambulatorial SUS `SIM`, ausência de motivo de desabilitação, tipo e nome de UBS/UBSF ou UPA. Os três hospitais foram cruzados com fontes municipais de urgência. A relação não é exaustiva nem garante funcionamento atual. Cada unidade informa CNES, fonte e data cadastral; a data de coleta não substitui a atualização do registro. Serviços específicos de UBS não são presumidos.

Para `27273-515`, o BrasilAPI informa Rua Campos, Siderlândia, mas retorna o centro municipal (-22.52306, -44.10417). Essa referência é descartada, mantendo endereço e `position: null`. Sem outro geocodificador, não há garantia de localização da rua por esse CEP. É possível usar **Localização → Usar minha localização**, mediante permissão, ou continuar sem distâncias. A posição do dispositivo permanece na interface.

O mapa enquadra a seleção de unidades e a referência do usuário quando disponível. Coordenadas CNES são cadastrais, sujeitas a inconsistências; uma posição fora do envelope regional foi omitida. O envelope é uma verificação preliminar, não um limite municipal oficial. Distâncias são aproximadas em linha reta, calculadas somente com duas posições utilizáveis. Endereço manual não recebe coordenadas inventadas.

Atualizar: `node scripts/import-cnes.mjs` (requer rede), revisar a seleção e executar `node scripts/check-cnes.mjs`, `dotnet run --project backend/MapaDaSaude.Checks` e `npm run build`. Versionar JSON e distribuição. Para outros hospitais, acrescentar evidência oficial ao importador antes de incluir. O script também aceita um JSON de resposta previamente baixada como argumento.

Fontes: [API oficial CNES](https://apidadosabertos.saude.gov.br/cnes/estabelecimentos?codigo_municipio=330630&limit=20&offset=0), [rede municipal de urgência](https://www2.voltaredonda.rj.gov.br/sms/index.php/component/content/article/12-interno/21-rede-de-urgencia-e-emergencia) e [Hospital Nelson Gonçalves](https://www.voltaredonda.rj.gov.br/comunicacao/noticias/29-sms/12376-hospital-dr-nelson-dos-santos-gon%C3%A7alves-se-destaca-por-atendimento-especializado-e-servi%C3%A7os-de-refer%C3%AAncia-em-volta-redonda/).

Compilação, 20 verificações da API, validação da base e consultas HTTP passaram. Verificação visual e fluxo de permissão do navegador ainda pendentes. Reinicie o backend após atualizar para aplicar a correção do CEP.

## Execução local

Backend C# / .NET 10 em `backend/`, integrado ao **BrasilAPI CEP v2** para consultar endereço e coordenadas aproximadas em uma única integração. O mapa usa React Leaflet 4 e OpenStreetMap, carregados sob demanda. A consulta está restrita a Volta Redonda/RJ conforme o TCC.

As unidades vêm da seleção CNES descrita acima. Coordenadas ausentes não impedem consultar o endereço. Rotas por vias, autenticação e Supabase continuam pendentes.

### Iniciar a versão atual

Pré-requisitos: Node.js 22/24 e SDK .NET 10. Execute `npm ci` na raiz e abra dois terminais:

```sh
# Terminal 1 — API
dotnet run --project backend/MapaDaSaude.Api

# Terminal 2 — frontend
npm run dev
```

No PowerShell, use `npm.cmd` se a execução de `npm.ps1` estiver bloqueada. Abra o endereço informado pelo Vite, escolha **Buscar unidades**, consulte `27215-010` e observe o endereço e o mapa. Os dados são enviados ao BrasilAPI somente quando você aciona **Consultar**.

Para testar: `dotnet run --project backend/MapaDaSaude.Checks` e `npm run build`. A compilação e 18 verificações automáticas passaram; a API também foi testada por HTTP com consulta real, erros e proxy do Vite. A validação visual no navegador ficou pendente por indisponibilidade da ferramenta de acesso nesta sessão.

Veja [estrutura, rotas e configuração da API](backend/README.md). O GitHub Pages não executa o backend. No build estático, sem `VITE_API_URL`, a consulta de CEP é feita diretamente ao BrasilAPI pelo navegador, preservando a restrição a Volta Redonda e a validação das coordenadas. Não é necessário configurar variável de ambiente para usar o CEP no Pages. Uma API própria pode ser usada opcionalmente definindo `VITE_API_URL` antes do build; no desenvolvimento, o proxy local continua sendo usado. A consulta direta depende da disponibilidade e do CORS do BrasilAPI e não usa o cache nem o limite de concorrência do backend. Execute `npm run test:location` e `npm run build` para verificar e gerar a distribuição em `docs/`.

## Histórico da versão 1.0.1 — demonstração anterior

As seções seguintes registram o comportamento e os testes da versão anterior; para executar a versão atual, siga as instruções acima.

Identidade visual baseada no template aprovado: verde e branco, ilustração de uma senhora, tipografia ampla, ações principais bem definidas, navegação responsiva, aumento de fonte, alto contraste e foco visível. A busca como visitante não exige nome ou cadastro e não persiste dados. A opção de conta exibe aviso de funcionalidade ainda não implementada.

### Executar localmente

Com Node.js 22 LTS ou 24 e npm, execute na raiz do projeto:

```sh
npm ci
npm run dev
```

Para conferir a distribuição, execute `npm run build` e depois `npm run preview`. O primeiro comando verifica os tipos com TypeScript e gera HTML, CSS, JavaScript e imagens em `docs/`. O segundo serve essa pasta por HTTP. A tag histórica `v1.0.0` preserva a demonstração anterior em HTML autônomo.

### Estrutura

- `src/App.tsx`: componentes, páginas, estados da navegação, questionário e diálogos.
- `src/data.ts`: tipos e registros sintéticos, separados da interface.
- `src/index.css`: importação Tailwind CSS 4, estilos de identidade, responsividade e acessibilidade.
- `src/main.tsx`: ponto de entrada React.
- `public/ilustracao.png`: ilustração recortada do template visual aprovado.
- `docs/index.html`: entrada da distribuição estática React 18 para GitHub Pages.
- `capturas/`: imagens reais da demonstração para o artigo.

## Caso de uso UC01 — localizar uma unidade

1. Escolha **Buscar unidades** (visitante).
2. Informe o CEP fictício `00000-000` ou clique em **Usar CEP de demonstração**. Também é possível preencher um bairro manualmente ou simular localização.
3. Selecione UBS, UPA, hospital com pronto atendimento ou todas.
4. Consulte os resultados, altere filtros e alterne a apresentação entre lista e mapa.
5. Abra os detalhes e observe as informações não confirmadas e a indisponibilidade de rotas.

## Módulo opcional de busca guiada

A ação **Preciso de ajuda para buscar** oferece seis escolhas, uma por tela, com Voltar, Pular e Continuar: categoria, serviço, método de localização, distância máxima, apresentação e ordenação. As seis perguntas são uma decisão de prototipação e não uma transcrição do questionário de planejamento; não coletam sintomas nem inferem gravidade. A seleção de serviços é demonstrativa, baseada exclusivamente nas opções marcadas.

## Correspondência com o artigo

O artigo consolidado e o questionário de planejamento orientam os requisitos. RF01 (visitante), RF02 (localização simulada/manual), RF03 (seleção), RF04 (filtros e ordenação sintéticos), RF05 (detalhes), RF06 (mapa ilustrativo, sem rota); RNF01 (aviso de segurança), RNF02 (sem persistência de visitante), RNF03 (informações não confirmadas), RNF04 (responsividade e alternativa textual ao mapa). RF07, RF08, autenticação, ViaCEP, geocodificação, geolocalização real, React Leaflet/OpenStreetMap, C#, Supabase e roteamento não foram implementados. Distâncias em linha reta são simuladas apenas na referência fictícia; nenhum dado real de estabelecimento é utilizado. Confirmar com orientador a aceitação dos dados sintéticos.

## Publicação e versionamento

O destino público é `alicegray-ux/mapa-da-saude`. A branch `main` contém a versão estável e `develop` concentra a evolução. A branch `feature/prototipo-web` e a tag `v1.0.0` preservam o protótipo original.

No GitHub, configure **Settings → Pages → Deploy from a branch → main → /docs**. Para atualizar o site, rode `npm ci` e `npm run build`, teste a distribuição e inclua `docs/` no commit integrado à `main`. A compilação usa caminhos relativos e inclui `.nojekyll`.

## Verificações da versão 1.0.1

A checagem TypeScript e o build Vite passaram. Os testes locais no Chromium carregaram a distribuição em `/mapa-da-saude/` com larguras de 390 e 1280 px. A página inicial, o CSS, o JavaScript, a ilustração e o ícone responderam por HTTP.

| Percurso | Resultado observado |
|---|---|
| Visitante e localização | Busca sem cadastro. O CEP de exemplo habilitou a referência fictícia. Um CEP desconhecido e a simulação de localização permitiram seguir pelo endereço manual. A busca manual omitiu distâncias. |
| Resultados e detalhes | O filtro UBS retornou duas unidades em ordem de distância simulada. Um filtro sem correspondências permitiu limpar a seleção. Lista, mapa, zoom e detalhes funcionaram. Telefone e horário apareceram como não confirmados e a rota como indisponível. |
| Busca guiada | As seis etapas permitiram pular. Marcar UBS e depois pular essa pergunta retornou todas as categorias. |
| Acessibilidade e privacidade | Aumento e redução de texto, contraste, navegação no diálogo com Tab e fechamento com Escape foram exercitados. O foco voltou ao botão de origem. A página inicial e os resultados couberam nas duas larguras. Ao fim do percurso, cookies e armazenamentos local e de sessão estavam vazios. |

Os testes verificam o comportamento da demonstração com dados sintéticos. Avaliação com usuários, validação dos estabelecimentos, permissão real de geolocalização e isolamento entre contas continuam pendentes.

**Em emergências, ligue para o SAMU 192.**
