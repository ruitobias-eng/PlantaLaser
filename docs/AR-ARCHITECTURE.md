# Arquitetura de Trena Digital e Realidade Aumentada (ARCore)

## 1. Princípios de Integração
- **Zero-Native na Sprint 0:** Todo o comportamento de AR é intermediado pelo contrato `ARMeasurementProvider`.
- **Prevenção de Falsa Precisão:** A incerteza métrica é calculada dinamicamente conforme a confiança dos feature points do ARCore.
- **Modos de Medição:**
  1. `distance`: Distância 3D entre duas âncoras.
  2. `horizontal`: Projeção horizontal ($d_h = \sqrt{dx^2 + dz^2}$) no plano de gravidade.
  3. `vertical`: Projeção vertical ($d_v = |dy|$) para alturas de teto e vãos.
  4. `room`: Sequenciamento de pontos de rodapé para formação automática de polígono.
