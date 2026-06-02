# ARCHITECTURE.md

**Arquitetura técnica — Drone Show Platform**

---

## Stack

```
Frontend       →  Next.js + TypeScript
Visualização   →  Three.js / WebGL (browser, zero install — é o produto)
Backend        →  Node.js + TypeScript (futuro — GCS, mission planner)
Algoritmos     →  Python via API (futuro — assignment avançado, path planning)
Protocolo      →  MAVLink + export .skyc (padrão da indústria)
Simulação      →  PX4 SITL via Docker (futuro — mesma arquitetura do hardware)
Real-time      →  WebSocket (futuro — telemetria ao vivo no browser)
```

---

## Estrutura de pastas

```
src/
  app/
    page.tsx              →  entry point — renderiza DroneScene
    globals.css           →  reset + Tailwind base

  components/
    DroneScene.tsx        →  componente principal — monta cena, instancia drones, conecta UI
    SimControls.tsx       →  UI Play/Pause/Reset + timeline scrubbing
    DebugPanel.tsx        →  toggles de debug (trajectories, collision points, flat colors)

  simulation/
    SceneSetup.ts         →  infraestrutura Three.js (renderer, camera, OrbitControls, grid)
    SimulationEngine.ts   →  loop de animação, clock, playback state, coordena drones
    Drone.ts              →  entidade drone (mesh glow multicamada + luz + trajetória)
    Trajectory.ts         →  trajetória Bézier entre dois pontos
    Formation.ts          →  geradores de posições geométricas (círculo, linha, grid)
    AssignmentEngine.ts   →  distribui drones para posições (usa Hungarian)
    HungarianAlgorithm.ts →  algoritmo de assignment ótimo O(n³)
    CollisionDetector.ts  →  verifica separação mínima entre pares de trajetórias

  types/
    simulation.types.ts   →  tipos compartilhados por todos os módulos

_DOCS/                    →  documentação como contexto (este arquivo)
```

---

## Mapa de dependências

```
DroneScene.tsx
  ├── SceneSetup.ts          (infraestrutura)
  ├── SimulationEngine.ts    (motor)
  │     ├── Drone.ts
  │     │     └── Trajectory.ts
  │     ├── AssignmentEngine.ts
  │     │     └── HungarianAlgorithm.ts
  │     └── CollisionDetector.ts
  │           └── Drone.ts (getPositionAt)
  ├── Formation.ts           (geração de posições)
  ├── SimControls.tsx        (UI)
  └── DebugPanel.tsx         (UI)
```

**Regra:** UI não conhece algoritmos. Algoritmos não conhecem UI. `SimulationEngine` é o único ponto de contato.

---

## Módulos em detalhe

### `DroneScene.tsx`

Ponto de entrada do simulador. Responsabilidades:

- Montar a cena Three.js via `createSceneSetup`
- Instanciar drones e trajetórias iniciais
- Instanciar e iniciar o `SimulationEngine`
- Receber eventos do engine (state, collision report) via callbacks
- Renderizar UI (formações, debug, controles)

**Não faz:** lógica de simulação, matemática, algoritmos.

### `SimulationEngine.ts`

Dono do loop de animação e estado de playback. Responsabilidades:

- Loop `requestAnimationFrame`
- Controle de play/pause/reset/seek
- Coordenar transições entre formações
- Disparar collision detection
- Gerenciar objetos visuais de debug (assignment lines, trajectory lines, collision markers)
- Notificar DroneScene via callbacks (`onStateChange`, `onCollisionReport`)

**Princípio:** qualquer coisa que depende de tempo vive aqui.

### `Drone.ts`

Entidade drone. Responsabilidades:

- Mesh visual (core + inner glow + outer glow) com `AdditiveBlending`
- PointLight
- Posição atual e atualização por progresso
- Estado de conflito (cor vermelha/laranja)
- Modo flat colors (toggle de debug)
- Delegar `getPositionAt` para a Trajectory

**Não faz:** lógica de cena, assignment, collision.

### `Trajectory.ts`

Trajetória Bézier cúbica entre dois pontos. Responsabilidades:

- Calcular posição em qualquer progresso 0–1
- Gerar arco de altitude proporcional à distância
- Renderizar visuais (curva amostrada + marcadores A/B)

**Ponto de evolução:** substituir por minimum-snap trajectory na Fase 3 sem mudar a interface pública.

### `Formation.ts`

Gera arrays de posições `THREE.Vector3[]` para formações geométricas.

- `circle` — posições em círculo, raio proporcional ao count
- `line` — posições em linha horizontal, espaçamento fixo
- `grid` — grid 2D, colunas calculadas por raiz quadrada do count

**Extensão futura:** `sphere`, `helix`, `custom` (import SVG).

### `AssignmentEngine.ts`

Interface entre formação e engine. Recebe drones + posições, retorna assignments.

- Monta matriz de custos (distância euclidiana)
- Chama `hungarianAlgorithm`
- Valida que todos os drones foram assignados

### `HungarianAlgorithm.ts`

Algoritmo puro. Entrada: matriz de custos N×N. Saída: array de assignments + custo total.

- Implementação Jonker-Volgenant — robusta, sempre completa o assignment
- Complexidade O(n³)
- Sem dependências externas — só TypeScript puro

**Limite prático:** ~500 drones no browser sem travar. Acima disso: Web Worker ou backend Python.

### `CollisionDetector.ts`

Verifica separação mínima entre cada par de trajetórias ao longo do tempo.

- Amostragem: 60 pontos por trajetória
- Dois níveis: `warning` (< 1.5u) e `collision` (< 0.3u)
- Retorna posição 3D do conflito para visualização
- Roda antes do show, não durante

---

## Princípios arquiteturais

**1. Separação UI / Simulação**
UI comunica com engine via callbacks. Engine não importa nada de React ou componentes.

**2. Cada módulo tem uma responsabilidade**
`Trajectory` calcula posição. `Drone` renderiza. `Engine` coordena. `AssignmentEngine` distribui. Não cruzar.

**3. Interface pública estável**
`getPositionAt(progress)`, `addToScene(scene)`, `dispose()` — qualquer substituição de implementação não quebra o sistema.

**4. Dispose explícito**
Todo objeto Three.js criado deve ser destruído. Sem memory leak. Todo módulo tem `dispose()`.

**5. Zero acoplamento entre algoritmos**
`HungarianAlgorithm` não conhece `Drone`. `CollisionDetector` não conhece `Formation`. Algoritmos recebem dados primitivos, retornam dados primitivos.

---

## Decisões de stack explicadas

**Three.js em vez de Unity/Unreal**
Produto SaaS não vive como desktop app. Browser ganha em distribuição e zero install. Unity só entra com motivo técnico forte. Ver `DECISIONS.md` ADR-001.

**Python para algoritmos pesados (futuro)**
Hungarian em O(n³) funciona no browser até ~500 drones. Acima disso, ou com minimum-snap trajectory, o cálculo vai para backend Python via API. Arquitetura já prevê isso — `AssignmentEngine` é a camada de abstração.

**PX4 SITL via Docker (futuro)**
Mesmo protocolo MAVLink do hardware real. Quando ligar drones físicos, zero retrabalho de arquitetura.

---

_Atualizado em: 2026 — Igor Colombini_
