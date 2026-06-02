# DECISIONS.md

**Architecture Decision Records — Drone Show Platform**

> Cada decisão técnica relevante registrada aqui com contexto, alternativas rejeitadas e consequências. Leia antes de sugerir mudanças de arquitetura.

---

## ADR-001: Three.js em vez de Unity/Unreal para visualização

**Status:** Aceito

**Contexto:**
Precisamos de um simulador 3D como produto central. Opções avaliadas: Three.js/WebGL, Unity WebGL, Unreal Engine.

**Decisão:** Three.js rodando no browser.

**Alternativas rejeitadas:**

- **Unity WebGL:** build lento, bundle pesado, deploy complexo, perde a proposta de zero install
- **Unreal Engine:** overkill para pontos de luz, sem ganho real, complexidade desnecessária
- **Unity Desktop:** produto SaaS não é desktop app — mata distribuição

**Consequências:**

- Sem física real de drone no simulador (compensado pelo PX4 SITL quando necessário)
- Performance limitada a ~1000 drones com instanced mesh (suficiente para fase atual)
- Zero install para o cliente — URL é o produto

---

## ADR-002: Hungarian Algorithm para assignment de drones

**Status:** Aceito

**Contexto:**
Dado N drones e N posições-alvo, precisamos decidir qual drone vai pra qual posição. Abordagens avaliadas: índice direto, nearest neighbor, Hungarian Algorithm.

**Decisão:** Hungarian Algorithm (implementação Jonker-Volgenant).

**Alternativas rejeitadas:**

- **Índice direto** (drone 1 → posição 1): causa cruzamento de trajetórias, inaceitável com 50+ drones
- **Nearest neighbor greedy:** local-optimal, não global-optimal — drones fazem percursos desnecessários
- **Simulated annealing:** complexidade desnecessária para o tamanho atual do problema

**Consequências:**

- O(n³) — funciona no browser até ~500 drones
- Acima de 500 drones: mover para Web Worker ou backend Python
- Assignment ótimo global não garante zero colisão — apenas minimiza cruzamentos. Collision Detector ainda necessário.

---

## ADR-003: Bézier cúbica para trajetórias (não minimum-snap)

**Status:** Aceito (temporário — revisão na Fase 3)

**Contexto:**
Sistemas reais usam minimum-snap trajectory (minimiza variação de aceleração). Mais correto fisicamente, mais complexo de implementar.

**Decisão:** Bézier cúbica com pontos de controle elevados.

**Alternativas rejeitadas:**

- **Lerp linear:** sem arco, sem suavidade, sem comportamento físico
- **Minimum-snap:** correto mas complexo — cálculo exige solver de otimização. Custo de engenharia alto para ganho visual marginal na fase atual.

**Consequências:**

- Visualmente convincente, fisicamente aproximado
- Interface pública `getPositionAt(progress)` estável — substituição por minimum-snap não quebra o sistema
- Revisitar quando Collision Detector exigir física real para garantias de separação

---

## ADR-004: Collision Detection por amostragem temporal (não analítico)

**Status:** Aceito

**Contexto:**
Verificar colisão entre duas trajetórias Bézier tem solução analítica (equações de grau alto), mas é complexa de implementar e validar.

**Decisão:** Amostragem de 60 pontos por trajetória, verifica distância em cada timestamp.

**Alternativas rejeitadas:**

- **Solução analítica:** correta mas complexa. Para Bézier cúbica, requer resolver polinômios de grau 6. Custo desproporcional ao ganho.
- **Amostragem com menos pontos:** 30 pontos cria gaps que podem deixar colisão passar. 60 é o mínimo confiável para duração de 3 segundos.

**Consequências:**

- Pode perder colisão muito curta entre amostras (janela de ~50ms para 60 pontos em 3s)
- Suficiente para validação visual e operacional
- Aumentar para 120 pontos se a duração do show aumentar significativamente

---

## ADR-005: Dois níveis de severidade no Collision Detector

**Status:** Aceito

**Contexto:**
Safety buffer da indústria é ~3 metros. Precisávamos decidir entre: binário (colide/não colide) ou multi-nível.

**Decisão:** Dois níveis — `warning` (< 1.5u) e `collision` (< 0.3u).

**Alternativas rejeitadas:**

- **Binário:** perde granularidade — operador não sabe se é quase-colisão ou violação grave
- **Três ou mais níveis:** complexidade de UI desnecessária. Dois já comunica o que importa.

**Consequências:**

- `warning` (laranja): violação do buffer de segurança operacional — requer atenção mas não é emergência
- `collision` (vermelho): contato quase físico — show não deve voar nessa condição
- Safety buffer em unidades de simulação, não metros reais — conversão necessária quando integrar com hardware

---

## ADR-006: AdditiveBlending para efeito de ponto de luz

**Status:** Aceito

**Contexto:**
Precisávamos que os drones parecessem fontes de luz reais sem usar shaders customizados ou post-processing (bloom).

**Decisão:** Três camadas de mesh (core + inner glow + outer glow) com `THREE.AdditiveBlending`.

**Alternativas rejeitadas:**

- **Shader customizado:** correto visualmente, alto custo de desenvolvimento e manutenção
- **EffectComposer + UnrealBloomPass:** qualidade alta mas custo de performance com 500+ drones
- **Sprite com textura de glow:** mais simples mas sem o feathering das camadas

**Consequências:**

- Visual convincente sem shaders
- Três meshes por drone aumenta draw calls — mitigar com instanced mesh na Fase 2
- `depthWrite: false` nas camadas de glow evita artefatos de z-fighting

---

## ADR-007: Arquitetura modular com SimulationEngine como hub central

**Status:** Aceito

**Contexto:**
Precisávamos de separação clara entre UI (React) e simulação (Three.js) para que ambos pudessem evoluir sem acoplamento.

**Decisão:** `SimulationEngine` como único ponto de contato entre UI e simulação. Comunicação via callbacks.

**Alternativas rejeitadas:**

- **Zustand/Redux para state global:** overhead desnecessário para fase atual
- **Context API com Three.js:** anti-pattern — Three.js muta objetos diretamente, React não deve saber disso
- **Refs diretos para objetos Three.js no componente:** quebra encapsulamento, dificulta testes

**Consequências:**

- UI só conhece: `play()`, `pause()`, `reset()`, `seekTo()`, `transitionToFormation()`, toggles de debug
- Adicionar features de simulação não muda contratos com UI
- SimulationEngine cresce em responsabilidade — monitorar complexidade e dividir se necessário

---

_Atualizado em: 2026 — Igor Colombini_
