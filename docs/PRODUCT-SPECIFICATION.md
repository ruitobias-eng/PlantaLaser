# PlantaLaser Pro / MedidaCerta v1.1
## Especificação do Produto — Arquitetura e Engenharia de Levantamento

### 1. Visão Geral
O **PlantaLaser Pro** é uma solução profissional para arquitetos, engenheiros civis, designers de interiores e profissionais de medição. A aplicação combina:
- Editor CAD 2D responsivo com precisão milimétrica.
- Reconstrução paramétrica com correção automática por diagonais (trilateração e triangulação).
- Trena digital baseada no Google ARCore para smartphones Android.
- Conectividade direta via Bluetooth Low Energy (BLE) com trenas laser profissionais (Bosch GLM, Leica Disto).
- Entrada multimodal via medição por voz e medição fotográfica calibrada.
- Arquitetura estritamente **Offline-First**, onde toda a lógica matemática executa no dispositivo sem dependência de nuvem.

### 2. Casos de Uso Críticos
1. **Levantamento Cadastral Rápido:** Modelagem de salas a partir de templates (Retângulo, Formato L) com inserção direta de medidas da trena laser ou ARCore.
2. **Ambientes Fora de Esquadro:** Levantamento de 4 paredes com ângulos não-retos. A medição de uma única diagonal (AC) reconstrói matematicamente o quadrilátero exato, eliminando ambiguidades e distorções.
3. **Pé-Direito e Vãos:** Medição instantânea de altura de teto, aberturas de portas e peitoris de janelas utilizando projeções gravitacionais verticais (AR).
