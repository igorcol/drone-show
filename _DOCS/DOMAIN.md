# DOMAIN.md

**Conhecimento de domínio — Drone Light Shows**

> Leia este arquivo antes de qualquer outro. É o glossário e a base conceitual que tudo no projeto assume como verdade.

---

## O conceito-chave: show é composição, não pilotagem

Drone light show **não é pilotagem em tempo real**. O show inteiro é calculado antes de um único drone decolar. Cada drone recebe sua trajetória completa, sobe, e a executa de forma autônoma — sincronizado via GPS timestamp.

```
ERRADO:  operador controla 500 drones ao vivo
CORRETO: operador compõe o show antes, drones executam sozinhos
```

O operador é **maestro**, não piloto. A analogia correta é composição musical — você escreve a partitura antes da performance.

---

## Pipeline de um show real

```
1. DESIGN     →  editor cria figuras/animações no espaço 3D
2. ASSIGN     →  algoritmo distribui qual drone vai pra qual posição
3. PATH PLAN  →  calcula trajetórias individuais sem colisão
4. VALIDATE   →  collision detector verifica toda a trajetória, não só os keyframes
5. EXPORT     →  trajetórias exportadas (.skyc / MAVLink) para os drones
6. UPLOAD     →  missão carregada nos drones antes de decolar
7. EXECUTE    →  drones voam autônomos. operador só monitora.
```

---

## Hardware real (referência — não construímos isso)

| Componente        | Solução padrão                                    |
| ----------------- | ------------------------------------------------- |
| Flight controller | Pixhawk / PX4 (firmware open source)              |
| GPS               | RTK GPS — precisão centimétrica, não métrica      |
| Comunicação       | MAVLink protocol via RF 900MHz                    |
| LEDs              | RGB endereçáveis controlados pelo FC              |
| Sincronização     | GPS PPS (Pulse Per Second) — todos no mesmo clock |

**RTK GPS é crítico.** GPS comum tem precisão de 3-5 metros. RTK tem precisão de 1-3 centímetros. Com 500 drones a 3 metros de separação, GPS comum é inutilizável.

---

## Formações e o espaço 3D

Os drones formam imagens **no ar**, não no chão. O público olha para cima e vê os drones pairando como pixels 3D. Cada drone é um voxel RGB.

```
público olha pra cima  ↑

[drone] [drone] [drone]     ← altitude ~100m
   [drone] [drone]          ← formando uma figura
[drone] [drone] [drone]

público no chão        ↓
```

Transições entre formações acontecem **no ar** — drone sai de uma posição aérea e vai para outra posição aérea.

---

## Algoritmos centrais do domínio

### Hungarian Algorithm (Assignment)

Dado N drones e N posições-alvo: qual drone vai pra qual posição?

- **Objetivo:** minimizar a soma total de distâncias percorridas
- **Complexidade:** O(n³) — funciona até ~500 drones no browser
- **Por que importa:** assignment por índice (drone 1 → posição 1) causa cruzamento de trajetórias e colisões. Hungarian garante caminhos ótimos sem cruzamento.
- **Acima de 500 drones:** mover para Web Worker ou backend Python

### Bézier Curves (Path Planning)

Trajetórias suaves entre posições. Usamos cúbica com 4 pontos de controle.

```
B(t) = (1-t)³P0 + 3(1-t)²tP1 + 3(1-t)t²P2 + t³P3
```

- P0 = posição atual
- P1, P2 = pontos de controle (elevados — criam o arco)
- P3 = posição destino

**Por que arco?** Trajetória reta entre duas posições pode violar altitude mínima. O arco garante que o drone sobe antes de cruzar o espaço — mais seguro e visualmente mais natural.

**Nota:** sistemas reais usam minimum-snap trajectory (minimiza variação de aceleração). Bézier é uma aproximação razoável para simulação. Minimum-snap entra quando o Collision Detector exigir física real.

### Velocity Profiling (Smoothstep)

Controla a velocidade ao longo da trajetória. Sem isso, drones saem e chegam de forma abrupta.

```
smoothstep(t) = t² × (3 - 2t)
```

Resultado: começa devagar, acelera no meio, desacelera no final. Comportamento físico natural.

### Collision Detection

Verificação espaço-temporal de separação mínima entre cada par de drones ao longo de toda a trajetória.

- **Não é reação:** roda antes do show, não durante
- **Amostragem:** N pontos no tempo por trajetória (usamos 60)
- **Safety buffer padrão da indústria:** 3 metros de separação mínima
- **Dois níveis no nosso sistema:**
  - `warning` → < 1.5 unidades — violação do buffer de segurança
  - `collision` → < 0.3 unidades — colisão quase física

---

## Protocolos e formatos de export

### MAVLink

Protocolo padrão de comunicação entre ground station e drones. Usado pelo PX4, ArduPilot, e todos os sistemas sérios da indústria.

- Formato de mensagens binárias
- Suporta waypoints, comandos de missão, telemetria
- Biblioteca Node.js: `node-mavlink`

### .skyc (SkyBrush/Skybrush)

Formato de arquivo de show usado pelo Skybrush — software open source de referência da indústria.

- JSON comprimido com trajetórias de cada drone
- Inclui timestamps, posições [x, y, z], cores [r, g, b] por momento
- Compatível com a maioria dos sistemas de voo de drone show
- **É o nosso target de export** — compatibilidade garante que o cliente usa nosso software com o hardware que já tem

---

## Modelo de negócio do mercado

- Shows comerciais vendem por **$500k – $2M por evento**
- Empresas de drone show são as compradoras da plataforma — não o público final
- Elas já têm frota. Compram **software para operar melhor**
- Mercados principais: Europa, Oriente Médio, Brasil (crescendo)
- Licenciamento SaaS tem margem alta porque o custo marginal de um novo cliente é próximo de zero

---

## O que NÃO é drone light show

| Conceito errado                   | Realidade                                                    |
| --------------------------------- | ------------------------------------------------------------ |
| Pilotagem ao vivo                 | Show é 100% pré-computado                                    |
| Drones pousam pra formar figuras  | Formações são no ar, sempre                                  |
| GPS comum é suficiente            | RTK GPS é requisito para precisão centimétrica               |
| Telemetria ao vivo durante o show | Show roda autônomo. Telemetria é monitoramento, não controle |
| Firmware próprio é necessário     | PX4 existe e funciona. Firmware próprio é armadilha de tempo |

---

## Glossário

| Termo         | Significado                                                  |
| ------------- | ------------------------------------------------------------ |
| GCS           | Ground Control Station — software que comanda os drones      |
| FC            | Flight Controller — computador embarcado no drone            |
| RTK           | Real-Time Kinematic — GPS de precisão centimétrica           |
| PPS           | Pulse Per Second — sinal de sincronização do GPS             |
| MAVLink       | Micro Air Vehicle Link — protocolo de comunicação padrão     |
| .skyc         | Formato de arquivo de show do Skybrush                       |
| Keyframe      | Posição/formação definida num momento específico do show     |
| Assignment    | Distribuição de drones para posições-alvo                    |
| Safety buffer | Distância mínima de segurança entre drones                   |
| Voxel         | Pixel 3D — cada drone é um voxel RGB no espaço               |
| Minimum-snap  | Trajetória que minimiza variação de aceleração (física real) |
| NOTAM         | Notice to Air Missions — notificação de uso do espaço aéreo  |
| ANAC          | Agência Nacional de Aviação Civil (Brasil)                   |
| DECEA/SARPAS  | Sistema de autorização de espaço aéreo (Brasil)              |

---

_Atualizado em: 2026 — Igor Colombini_
