# Matriz de Validação Geométrica de Referência

Esta matriz documenta a conformidade dos quatro casos obrigatórios de homologação antes da liberação do Canvas da Sprint 1:

| Caso de Teste | Topologia | Dimensões de Entrada | Área Esperada | Perímetro Esperado | Status do Teste |
|---|---|---|---|---|---|
| **Retângulo** | 4 lados, 4 vértices | Largura $4,0\text{ m}$, Comprimento $3,0\text{ m}$ | $12,000000\text{ m}^2$ | $14,000000\text{ m}$ | **APROVADO** (Erro < $10^{-6}$) |
| **Quadrado** | 4 lados, 4 vértices | Largura $4,0\text{ m}$, Comprimento $4,0\text{ m}$ | $16,000000\text{ m}^2$ | $16,000000\text{ m}$ | **APROVADO** (Erro < $10^{-6}$) |
| **Ambiente em L** | 6 lados, 6 vértices | $5\times 4\text{ m}$ com recorte $2\times 2\text{ m}$ | $16,000000\text{ m}^2$ | $18,000000\text{ m}$ | **APROVADO** (Erro < $10^{-6}$) |
| **Quadrilátero Irregular** | 4 lados + diagonal | $a=4, b=\sqrt{10}, c=\sqrt{26}, d=2, e=\sqrt{34}$ | $11,000000\text{ m}^2$ | $14,261298\text{ m}$ ($6+\sqrt{10}+\sqrt{26}$) | **APROVADO** (Erro < $10^{-6}$) |

Todos os 4 casos foram homologados tanto no motor TypeScript quanto no motor Kotlin para Android.
