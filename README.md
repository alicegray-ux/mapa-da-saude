# Mapa da Saúde

**Encontre saúde perto de você.**

Protótipo acadêmico independente de plataforma web georreferenciada para localização de unidades que atendem pelo SUS no município de Volta Redonda (RJ). Desenvolvido para demonstrar a camada de apresentação do TCC; não tem vínculo institucional com o SUS nem fornece diagnóstico, triagem, classificação de risco ou recomendações clínicas.

![Página inicial](capturas/mapa_inicio.png)

## Versão 1.0.0 — demonstração

Identidade visual baseada no template aprovado: verde e branco, ilustração de uma senhora, tipografia ampla, ações principais bem definidas, navegação responsiva, aumento de fonte, alto contraste e foco visível. A busca como visitante não exige nome ou cadastro e não persiste dados. A opção de conta exibe aviso de funcionalidade ainda não implementada.

### Abra agora (sem instalar)

Abra `docs/index.html` no navegador. Este HTML inclui a versão transpilada do TypeScript, Tailwind compilado e React 16.0/React DOM 16.0.1 (bibliotecas locais disponíveis). Não usa CDN, internet ou servidor. O projeto-fonte está preparado para React 18.

### Ambiente de desenvolvimento

Requisitos: Node.js 20+ (ou 22) e npm.

```sh
npm install
npm run dev
```

Para produção: `npm run build`; os arquivos são gerados em `dist/`. O ambiente de criação não conseguiu acessar o registro npm, então o build Vite e a checagem completa de tipos ainda não foram executados. A demonstração autônoma foi transpilada e testada no Chromium.

### Estrutura

- `src/App.tsx`: componentes, páginas, estados da navegação, questionário e diálogos.
- `src/data.ts`: tipos e registros sintéticos, separados da interface.
- `src/index.css`: importação Tailwind CSS 4, estilos de identidade, responsividade e acessibilidade.
- `src/main.tsx`: ponto de entrada React.
- `public/ilustracao.png`: ilustração recortada do template visual aprovado.
- `docs/index.html`: demonstração estática autônoma, pronta para servir via GitHub Pages.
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

Referências de planejamento: `TCC_consolidado_07-12-2026-1.docx` e `DOC-20261202-WA0194.docx`. RF01 (visitante), RF02 (localização simulada/manual), RF03 (seleção), RF04 (filtros e ordenação sintéticos), RF05 (detalhes), RF06 (mapa ilustrativo, sem rota); RNF01 (aviso de segurança), RNF02 (sem persistência de visitante), RNF03 (informações não confirmadas), RNF04 (responsividade e alternativa textual ao mapa). RF07, RF08, autenticação, ViaCEP, geocodificação, geolocalização real, React Leaflet/OpenStreetMap, C#, Supabase e roteamento não foram implementados. Distâncias em linha reta são simuladas apenas na referência fictícia; nenhum dado real de estabelecimento é utilizado. Confirmar com orientador a aceitação dos dados sintéticos.

## Publicação e versionamento

Repositório de destino: `alicegray-ux/mapa-da-saude` (público, conforme autorizado). Branch de desenvolvimento: `feature/prototipo-web`; preservar `main`. Commits descritivos (`feat:`, `fix:`, `style:`, `docs:`).

Para publicar a demonstração desta versão no GitHub Pages, em um repositório com Pages habilitado: Settings → Pages → Deploy from a branch → `feature/prototipo-web` → `/docs` → Save. Não publique documentos do TCC, credenciais ou dados pessoais. No plano GitHub Free o Pages exige repositório público; manter código privado exige plano compatível ou outra hospedagem. O site publicado será público. A publicação remota ainda não foi realizada.

Após alterar o código, a pasta `docs/` precisa ser atualizada com um novo build antes de publicar a versão seguinte; não é atualizada automaticamente. Em ambiente npm funcional, use `npm run build` e copie o conteúdo de `dist/` para `docs/`, preservando `.nojekyll`.

## Verificações desta entrega

Teste automatizado no Chromium, com conteúdo HTML autônomo: fluxo visitante/CEP/UBS/resultados/detalhes; avanço das seis perguntas com Pular; tela inicial mobile de 390 px sem rolagem horizontal. Não constitui validação de usabilidade ou eficácia assistencial.

**Em emergências, ligue para o SAMU 192.**
