# PlantaLaser Pro — Arquitetura de Software

## 1. Princípios de Engenharia
- **Mobile-First & Touch Precision:** Alvos de toque estritamente $\ge 48\times 48\text{ dp}$.
- **Offline-First:** Banco de dados e motor de geometria 100% locais no dispositivo.
- **Isolamento de Domínio (Pure Core):** O núcleo geométrico não possui dependências de DOM, Canvas, React, Capacitor, Bluetooth ou ARCore.
- **Imutabilidade e Rastreabilidade:** Toda medição armazena timestamp, incerteza, dispositivo de origem e estado bruto para auditoria.

## 2. Camadas do Sistema
```
┌────────────────────────────────────────────────────────┐
│   Interface do Usuário (Jetpack Compose / M3 Canvas)    │
└──────────────────────────┬─────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────┐
│          Camada de Aplicação & ViewModels              │
└──────────┬───────────────────────────────┬─────────────┘
           │                               │
┌──────────▼───────────────┐   ┌───────────▼─────────────┐
│   Contratos & Mocks      │   │  Core Geométrico Puro   │
│  - ARMeasurementProvider │   │  - Tolerances & Vector  │
│  - LaserBLEProvider      │   │  - Polygon & Shoelace   │
│  - VoiceParser           │   │  - Diagonal Solver      │
└──────────────────────────┘   └─────────────────────────┘
```
