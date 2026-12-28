# Contratos de Medição e Rastreabilidade

Cada medição física gravada no PlantaLaser Pro contém:
- `id`: UUID único da medição.
- `originalValue`: Valor capturado originalmente pelo sensor.
- `originalUnit`: Unidade nativa informada (`m`, `cm`, `mm`, `in`, `ft`).
- `canonicalValue`: Valor normalizado em metros com ponto flutuante de 64 bits.
- `source`: Origem auditável (`manual`, `ar`, `laser`, `voice`, `template`, `calculated`).
- `timestamp`: Timestamp Unix em milissegundos.
- `qualityStatus`: Estado de validação (`raw`, `confirmed`, `adjusted`).
- `uncertainty`: Margem de erro estimada do instrumento em metros.
