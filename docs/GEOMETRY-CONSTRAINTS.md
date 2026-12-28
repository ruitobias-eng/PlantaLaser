# Restrições Geométricas e Graus de Liberdade

## 1. Tipos de Restrições Suportadas
- `orthogonal`: Força ângulo de 90° entre duas paredes consecutivas.
- `fixed_length`: Trava o comprimento métrico de uma alvenaria confirmada.
- `fixed_angle`: Trava o ângulo interno entre duas arestas.
- `horizontal` / `vertical`: Alinha o segmento estritamente ao eixo Cartesiano correspondente.
- `parallel` / `perpendicular`: Restringe a orientação relativa entre duas paredes não contíguas.

## 2. Tratamento de Inconsistências
Quando todas as paredes de um circuito fechado estão confirmadas e é inserida uma medição contraditória, o motor **não altera silenciosamente medições confirmadas**. Ele sinaliza o circuito como `inconsistent`, calcula o vetor de fechamento e apresenta o diagnóstico para decisão do arquiteto.
