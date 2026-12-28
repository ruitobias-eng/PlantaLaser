# Sistema de Coordenadas e Convenções

## 1. Plano Arquitetônico 2D (Planta Baixa)
- **Origem (0, 0):** Canto de referência inicial ou vértice A.
- **Eixo X:** Sentido horizontal (positivo para a direita / leste).
- **Eixo Y:** Sentido de profundidade (positivo para cima / norte).
- **Sentido Angular:** Anti-horário (trigonométrico) com ângulo $0$ rad ao longo do semi-eixo $+X$.

## 2. Sistema Espacial 3D (AR / Realidade Aumentada)
- **Eixo Y:** Alinhado à gravidade (vetor ascendente vertical).
- **Eixo X:** Lateral relativo à câmera.
- **Eixo Z:** Profundidade longitudinal da câmera.
- **Projeção para Piso:**
  - $d_{\text{horizontal}} = \sqrt{\Delta x^2 + \Delta z^2}$
  - $d_{\text{vertical}} = |\Delta y|$
