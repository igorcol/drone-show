# ROADMAP.md

**Roadmap — Drone Show Platform**

---

## Estado atual

### ✅ Fase 1 — Simulação base (completa)

```
✅ Next.js + TypeScript configurado
✅ Three.js integrado (canvas 3D no browser)
✅ Cena 3D com grid e câmera livre (OrbitControls)
✅ 1 drone (esfera de luz) no espaço 3D
✅ Trajetória simples A → B pré-computada
✅ Play / Pause / Reset
✅ Timeline scrubbing (arrastar o tempo)
✅ Bézier curves (trajetória em arco suave)
✅ Velocity profiling / smoothstep (aceleração natural)
✅ Arquitetura modular (Drone, Trajectory, SimulationEngine, Formation, AssignmentEngine)
✅ Multi-drone com cores independentes
✅ Formações geométricas (círculo, linha, grid)
✅ Hungarian Algorithm para assignment ótimo
✅ Collision Detector (dois níveis: warning + collision)
✅ Visualização de conflitos (drones coloridos + markers 3D)
✅ Debug panel (Show Trajectories, Show Collision Points, Flat Colors)
✅ Efeito de ponto de luz (AdditiveBlending multicamada)
```

---

## O que vem a seguir

### 🔄 Fase 2 — Keyframes (próxima)

**Objetivo:** transformar o simulador em um show real — sequência de formações encadeadas com timing.

```
→ KeyframeTimeline          lista ordenada de {formação, timestamp}
→ Show playback             engine executa formações em sequência automática
→ UI de timeline            visualização e edição dos keyframes
→ Transição automática      ao chegar no timestamp, engine faz a transição
→ Loop de show              opção de repetir o show completo
```

**Por que agora:** hoje você tem um simulador de uma transição. Keyframes transforma isso em um show com N formações. É o que fecha uma demo com cliente.

---

### Fase 3 — Formation Designer

**Objetivo:** cliente cria formas customizadas sem depender de formações hard-coded.

```
→ Import SVG               converte paths SVG em posições de drones
→ Import texto             texto → fonte → posições de drones
→ Editor de pontos         adicionar/mover/remover posições manualmente
→ Formações customizadas   salvar formação criada pelo cliente
```

**Ponto de atenção:** import SVG tem complexidade não óbvia. SVG é um path vetorial — precisa ser amostrado em N pontos igualmente espaçados para que os drones fiquem distribuídos uniformemente. Bibliotecas: `paper.js` ou `svg-pathdata`.

---

### Fase 4 — Export + Preview

**Objetivo:** cliente consegue exportar o show para voar.

```
→ Export .skyc             formato Skybrush — padrão da indústria
→ Export MAVLink           waypoints para drones com PX4
→ Preview da plateia       câmera fixa no ponto de vista do público
→ Relatório de validação   resumo de colisões, duração total, drones utilizados
```

**Ponto de atenção:** export .skyc exige hardware para validar. Construir o formato correto sem poder testar o arquivo em drones reais é arriscado. Priorizar após ter acesso a hardware ou parceiro que valide.

---

### Fase 5 — Performance + Escala

**Objetivo:** suportar 500+ drones sem degradar performance.

```
→ Instanced mesh           GPU rendering — um draw call para N drones
→ Web Worker               Hungarian Algorithm fora da thread principal
→ Backend Python           path planning avançado via API
→ Minimum-snap trajectory  física real de trajetória
→ LOD (Level of Detail)    reduz geometria de drones distantes da câmera
```

**Trigger:** quando o cliente tiver mais de 100 drones e a performance começar a degradar.

---

### Fase 6 — Produto comercial

**Objetivo:** primeiro cliente pagando.

```
→ Auth + multi-tenant      cada empresa tem seus shows isolados
→ Salvar/carregar shows    persistência real (banco de dados)
→ Compliance básico        ANAC/DECEA — checklist de validação
→ Demo gravável            exporta vídeo do show para vender
→ Onboarding               cliente configura frota, define espaço de voo
```

---

## Princípios de priorização

1. **O que pode ser validado visualmente agora** > o que depende de hardware
2. **O que fecha uma demo** > o que melhora uma feature existente
3. **O que trava a primeira venda** > o que melhora a décima venda
4. **Arquitetura que escala** > otimização prematura

---

## O que não entra no roadmap (e por quê)

| Item                            | Decisão                                  |
| ------------------------------- | ---------------------------------------- |
| Firmware próprio                | PX4 resolve. Armadilha de tempo.         |
| Telemetria ao vivo durante show | Show é pré-programado. Ao vivo é frágil. |
| Mobile app                      | Browser é o produto.                     |
| Marketplace de shows            | Problema de daqui 24 meses.              |
| IA generativa de coreografia    | Interessante, não urgente.               |

---

_Atualizado em: 2026 — Igor Colombini_
