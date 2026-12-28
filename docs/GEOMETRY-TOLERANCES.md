# Sistema de Tolerâncias e Precisão Numérica

## Separação Estrita de Tolerâncias

| Tolerância | Valor | Aplicação |
|---|---|---|
| **Epsilon Numérico** | $1 \times 10^{-9}$ | Prevenção de divisão por zero e arredondamento em float64. |
| **Tolerância Angular** | $0,00087\text{ rad}$ ($\approx 0,05^\circ$) | Paralelismo e ortogonalidade em nós CAD. |
| **Tolerância de Fechamento** | $0,005\text{ m}$ ($5\text{ mm}$) | Fechamento de laço fechado em polígonos de alvenaria. |
| **Tolerância Física de Campo** | $0,01\text{ m}$ ($1\text{ cm}$) | Detecção de erro grosseiro de medição física. |
| **Epsilon de Teste** | $1 \times 10^{-6}$ | Comparação exata em suites de teste determinísticas. |

Nenhum arredondamento é executado durante passos intermediários da cadeia matemática.
