# Fórmulas Geométricas e Motor de Solução — PlantaLaser Pro

## 1. Distâncias
- **2D Euclidiana:**
  $$d_{2D} = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$$
- **3D Espacial:**
  $$d_{3D} = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2 + (z_2 - z_1)^2}$$
- **Distância Horizontal AR:**
  $$d_h = \sqrt{(x_2 - x_1)^2 + (z_2 - z_1)^2}$$
- **Distância Vertical AR:**
  $$d_v = |y_2 - y_1|$$

## 2. Área Poligonal (Fórmula de Shoelace / Gauss)
$$A = \frac{1}{2} \left| \sum_{i=0}^{n-1} (x_i y_{i+1} - x_{i+1} y_i) \right|$$
com $x_n = x_0$ e $y_n = y_0$.

## 3. Solver de Reconstrução por Diagonais (Trilateração 2D)
Para um quadrilátero com lados $a = AB$, $b = BC$, $c = CD$, $d = DA$ e diagonal de referência $e = AC$:
1. Validação de desigualdade triangular:
   $$|a - b| < e < a + b \quad \text{e} \quad |c - d| < e < c + d$$
2. Posicionamento de $A = (0, 0)$ e $C = (e, 0)$.
3. Coordenadas de $B$:
   $$B_x = \frac{a^2 + e^2 - b^2}{2e}, \quad B_y = \pm \sqrt{a^2 - B_x^2}$$
4. Coordenadas de $D$:
   $$D_x = \frac{d^2 + e^2 - c^2}{2e}, \quad D_y = \mp \sqrt{d^2 - D_x^2}$$
5. Verificação de autointerseção de segmentos e determinação de convexidade.
