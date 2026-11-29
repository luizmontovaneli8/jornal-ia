# Radar.ia

Jornal virtual diário (PWA) com notícias checadas de **Claude/Anthropic, IA, SaaS e Vibecoding**.

- `index.html` — o site (página única, sem build).
- `edicoes.json` — as edições, mais nova primeiro. **É o único arquivo que a tarefa diária altera.** O site lê esse arquivo direto do GitHub (raw.githubusercontent.com), então a Vercel não precisa refazer o deploy a cada edição.
- `manifest.webmanifest`, `sw.js`, `icon.svg`, `icon-*.png`, logos — o que faz o site virar app instalável e funcionar sem internet.
- Visual: template Radar.ia (fundo escuro, filtros por nicho, abas Hoje / Arquivo / Descartadas).
- `vercel.json` — impede que o navegador guarde versões velhas das notícias.

Hospedagem: GitHub Pages (Settings > Pages > branch main, pasta raiz) ou Vercel. Os caminhos são relativos, então funciona nos dois.
Atualização: uma tarefa agendada do Claude busca e checa as notícias às 5h43 (horário de Brasília) e faz commit do `edicoes.json`; a Vercel publica sozinha.

Não altere o formato do `edicoes.json` sem ajustar a tarefa diária.
