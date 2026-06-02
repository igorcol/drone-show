Roadmap completo — Drone Show Platform

Onde estamos agora
✅ Next.js + TypeScript + Three.js
✅ Cena 3D com grid e câmera livre
✅ Drone único A→B com Play/Pause/Reset
✅ Multi-drone com cores independentes
✅ Formações geométricas (círculo, linha, grid)
✅ Arquitetura modular (Drone, Trajectory, SimulationEngine, Formation, AssignmentEngine)

Fase 1 — Simulação base (estamos aqui)
O que falta:
→ Bézier curves          trajetória curva, drone sobe em arco
→ Velocity profiling     easing — acelera e desacelera naturalmente
→ Timeline scrubbing     arrastar o tempo pra ver qualquer momento do show
Por que: sem isso parece slide de PowerPoint. Com isso parece produto real. É o mínimo visual pra mostrar pra alguém de fora.
Como: Trajectory.ts ganha Bézier cúbica. SimulationEngine aplica smoothstep no progress. Timeline é um slider que controla o progress diretamente.

Fase 2 — Assignment Engine real
O que falta:
→ Hungarian Algorithm    assignment ótimo — minimiza distância total de voo
→ Visualização de paths  linha de cada drone da posição atual até destino
Por que: hoje o assignment é por índice — drone 1 vai pra posição 1. Funciona com 5 drones, quebra feio com 50. Drones cruzam trajetórias, fazem percursos desnecessários. Hungarian resolve o problema de forma ótima: dado N drones e N posições, encontra a combinação que minimiza a soma total de distâncias.
Como: AssignmentEngine.ts ganha implementação real do Hungarian. É algoritmo O(n³) — aceitável até ~500 drones no browser, acima disso vai pra worker thread.

Fase 3 — Collision Detector
O que falta:
→ Verificação de colisão temporal    cada par de trajetórias em todo o tempo
→ Visualização de conflito           drone vermelho pulsando = problema
→ Separação mínima configurável      buffer de segurança (padrão: 3m)
Por que: é o núcleo técnico do produto. Não basta checar posições finais — dois drones podem colidir no meio da trajetória mesmo chegando em lugares diferentes. É o problema que justifica a plataforma existir.
Como: para cada par de drones, amostra N pontos ao longo do tempo e verifica distância mínima. Se menor que o buffer: conflito. Roda antes do show, não durante. Output: lista de conflitos com timestamp e par de drones envolvidos.

Fase 4 — Formation Designer + Export
O que falta:
→ Importar SVG              converte vetores em posições de drones
→ Keyframes + timeline      múltiplas formações temporizadas em sequência
→ Export .skyc / MAVLink    formato padrão da indústria
→ Preview da plateia        câmera fixa no ponto de vista do público
Por que: é quando o cliente consegue usar sem você. Hoje as formações são hard-coded. O designer precisa criar, encadear e exportar o show completo.
Como: SVG é parseado em paths, amostrado em N pontos igualmente espaçados — cada ponto é um drone. Keyframes são formações com timestamp. Export serializa trajetórias validadas em .skyc (formato SkyBrush, padrão real da indústria).

Fase 5 — Produto comercial
O que falta:
→ Auth + multi-tenant        cada empresa tem seus shows isolados
→ Salvar/carregar shows      persistência real
→ Relatório de validação     colisões, compliance básico ANAC/DECEA
→ Demo gravável              exporta vídeo do show pra vender
Por que: primeiro cliente pagando. Tudo antes disso é construção de produto — isso é geração de caixa.

Visão geral
FaseEntregaServe pra1 ✅ + path planningSimulador fluidoValidar stack, mostrar conceito2Assignment realEscalar pra 50–500 drones3Anti-colisãoNúcleo técnico do produto4Editor + exportCliente opera sozinho5Produto completoPrimeira venda