# Modelos de Domínio — PlantaLaser Pro v1.1

## Entidades Principais

### Point2D
```typescript
export interface Point2D {
  readonly x: number;
  readonly y: number;
}
```

### Point3D
```typescript
export interface Point3D {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
```

### Vertex
Identificador e posição euclidiana no plano da planta baixa:
- `id: string`
- `position: Point2D`
- `constraints?: GeometryConstraint[]`

### Wall
Segmento de alvenaria delimitado por vértices de início e fim. O comprimento nunca é duplicado; é derivado da distância euclidiana entre os vértices:
- `id: string`
- `startVertexId: string`
- `endVertexId: string`
- `thicknessMeters: number` (padrão: 0,15 m)
- `heightMeters?: number`
- `measurementStatus: 'estimated' | 'measured' | 'validated' | 'inconsistent'`

### Room
Agregação poligonal de vértices, paredes, diagonais e aberturas que compõem o contorno interno do ambiente.
