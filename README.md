# NeuroKids — Pequenas Mentes, Grandes Descobertas
Versão 1.0 • PWA independente, em português brasileiro, sem dependências externas em execução.

## Iniciar
O aplicativo utiliza IndexedDB e Service Worker. Abra por meio de HTTPS ou localhost, não pelo protocolo file://.
- Descompacte o ZIP.
- No terminal, entre na pasta que contém index.html e execute `python3 -m http.server 8080`.
- Acesse http://localhost:8080.
- O perfil inicial "Explorador", faixa 5–6 anos, não contém dados reais.

## Publicar no GitHub Pages (repositório exclusivo)
1. Crie um novo repositório chamado `neurokids` (não utilize os repositórios de outros aplicativos).
2. Extraia o ZIP e envie **o conteúdo** para a raiz do novo repositório: index.html, style.css, games.js, app.js, manifest.webmanifest, sw.js, icons/ e .nojekyll. README.md e tests/ são opcionais no deploy.
3. Em Settings → Pages, escolha Deploy from a branch, main, /(root), Save. Aguarde o endereço que o GitHub mostrar.
4. Verifique que o endereço HTTPS abre o NeuroKids. O aplicativo usa caminhos relativos; funciona em subdiretório do GitHub Pages.
5. Acesse online inicialmente e aguarde a instalação do Service Worker. Depois teste em modo avião, recarregue e abra um jogo.
6. iPhone/iPad: abra no Safari → Compartilhar → Adicionar à Tela de Início. No Android/Chrome, use a opção Instalar/Adicionar à tela inicial disponível no menu.
7. Para atualizar: altere os arquivos e incremente o identificador CACHE em sw.js. O IndexedDB permanece separado do cache.
Nenhuma publicação foi realizada nesta entrega. O endereço definitivo dependerá do repositório criado.

## Manual do responsável
- Interface infantil: início, missão, oito mundos, favoritos e conquistas.
- Cada área tem 15 atividades, total de 120 fichas jogáveis. Vários jogos compartilham mecanismos; nomes distintos não significam validação psicométrica independente.
- Abra a Área adulta para trocar apelido/faixa etária, adicionar perfis, configurar dificuldade por habilidade, planejar sessões, abrir histórico e gerar material.
- Para 5 anos, comece no nível 1. Em dupla excepcionalidade, escolha níveis diferentes em cada área. Idade é referência de configuração, não limite.
- Adaptação: três atividades concluídas no mesmo nível e área, sem erros ou pistas, elevam um nível; se duas das três tiverem 3+ erros ou 2+ pistas, reduz um nível. A adaptação é opcional por área. Não usa velocidade.
- Missão: check-in opcional, energia, duração e plano. O tempo é um limite consultado entre atividades, não cronômetro coercitivo. Pausas opcionais.
- Descobrindo minhas habilidades: atividade de cada uma das oito áreas; sem classificação. Uma missão interrompida registra apenas a atividade iniciada; não retoma a fila da missão.
- Materiais: selecione área, dificuldade, quantidade e modo econômico, gere e use Imprimir/Salvar PDF. Gabaritos acompanham a folha. Atividades manuais precisam de supervisão.
- O PIN é opcional e apenas separa a interface adulta; não é autenticação criptográfica robusta. O hash não protege o conteúdo de IndexedDB contra alguém com acesso ao dispositivo.
- Faça backups periódicos pelo painel. A restauração substitui o estado local depois de confirmação. O arquivo é JSON sem criptografia: não compartilhe publicamente.
- Remover perfil e apagar dados são ações explícitas com confirmação.
- O modo profissional é local; não oferece contas remotas, comunicação com crianças nem sincronização em nuvem.
- Narração: recurso de síntese de voz do navegador, com botão de repetir. Pode depender de vozes instaladas e suporte do navegador. Exercícios verbais podem precisar de mediação adulta.

## Arquitetura
- index.html: shell acessível e navegação.
- style.css: layout adaptável e regras de impressão.
- games.js: catálogo original de jogos e geradores parametrizados; seis mecanismos (escolha, busca, pares, ordenação, memória e traçado).
- app.js: renderização, regras de jogo, registro de sessões, adaptação por área, perfis, impressão e backup.
- manifest.webmanifest + icons/: instalação.
- sw.js: pré-cache dos recursos locais e navegação offline; escopo relativo, cache próprio.
- IndexedDB: neurokids-local-v1, store data, chave state. Não há servidor, analytics, anúncios ou requisições externas automáticas.
- tests/: testes de geradores, lógica e roteiro de teste de navegador.

## Recursos e limites da versão
Implementados: 8 áreas, 120 fichas, 5 níveis de seleção, tarefas parametrizadas, perfis, adaptações, missão, check-in, pausas, progresso, favoritos, conquistas, painel local de adulto/profissional, planejamento, histórico, CSV, impressão de folha/gabarito, orientações familiares, backup JSON, acessibilidade básica e arquivos PWA.

Nem toda ficha escala nos cinco níveis do mesmo modo: tarefas de situação cotidiana e alguns conceitos têm enunciado fixo. Alguns jogos iniciais têm textos e requerem mediação de adulto para crianças pré-alfabetizadas. Atividades de coordenação são traçados e exercícios físicos sugeridos; não existe medição clínica motora, recorte digital real ou sensor de movimento. As folhas são geradas em HTML para impressão/PDF, não arquivos PDF prontos previamente. Gamificação por mundos, favoritos e conquistas de participação; não inclui editor completo de avatar, coleção desbloqueável ou certificados. Não há plano com lembretes, retomada de fila interrompida, autenticação em nuvem ou painel remoto multiusuário. A conformidade WCAG 2.2 AA e LGPD não foi certificada; requer auditoria. A validação psicopedagógica, clínica e comercial está pendente. Resultados refletem apenas desempenho nas tarefas, não inteligência, gravidade de TDAH ou diagnóstico.

## Testes
`node tests/generators.cjs` — valida 15.000 instâncias de desafios.
`node tests/logic.cjs` — roda regras reais em contexto de JavaScript simulado, sem DOM real. Execute a partir da raiz do projeto.
`node tests/browser.cjs` — roteiro Playwright de integração (necessita instalar Playwright e Chromium, servidor local na porta 8766 ou TEST_URL). Configure CHROMIUM para o caminho do executável.
Veja TESTES.md para resultados e pendências.
