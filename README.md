# Mapa da Saúde

**Encontre saúde perto de você.**

**[Abrir o Mapa da Saúde](https://alicegray-ux.github.io/mapa-da-saude/)** · [Repositório público no GitHub](https://github.com/alicegray-ux/mapa-da-saude)

Protótipo acadêmico independente de plataforma web georreferenciada para localização de unidades que atendem pelo SUS no município de Volta Redonda (RJ). Desenvolvido para demonstrar a camada de apresentação do TCC; não tem vínculo institucional com o SUS nem fornece diagnóstico, triagem, classificação de risco ou recomendações clínicas.

![Página inicial](capturas/mapa_inicio.png)

## Versão 1.1.0 — localização real por CEP

Backend C# / .NET 10 em `backend/`, integrado ao **BrasilAPI CEP v2** para consultar endereço e coordenadas aproximadas em uma única integração. O mapa usa React Leaflet 4 e OpenStreetMap, carregados sob demanda. A consulta está restrita a Volta Redonda/RJ conforme o TCC.

As unidades de saúde continuam sintéticas e não recebem marcadores no mapa real. Coordenadas ausentes não impedem a consulta do endereço. Distâncias reais, rotas, autenticação, Supabase e geolocalização do dispositivo continuam fora desta entrega; a opção de localização demonstrativa permanece identificada como simulação.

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

Veja [estrutura, rotas e configuração da API](backend/README.md). O GitHub Pages não executa o backend: a publicação funcional precisa de uma API hospedada e de `VITE_API_URL` configurada antes do build. A versão publicada em `main` não é atualizada automaticamente por esta branch de implementação.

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
