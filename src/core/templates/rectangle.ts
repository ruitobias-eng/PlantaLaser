import { Room } from '../models/Room';
import { Vertex } from '../models/Vertex';
import { Wall } from '../models/Wall';

export interface RectangleParams {
  readonly widthMeters: number; // e.g. 4.0 m
  readonly lengthMeters: number; // e.g. 3.0 m
  readonly wallThicknessMeters?: number; // e.g. 0.15 m
  readonly roomId?: string;
  readonly roomName?: string;
}

/**
 * Creates a rectangular room where vertices represent the internal boundary.
 *
 * Default configuration:
 * Width = 4.0 m, Length = 3.0 m
 * Vertices:
 *   v0: (0, 0)
 *   v1: (4, 0)
 *   v2: (4, 3)
 *   v3: (0, 3)
 *
 * Internal Area = 12.0 m²
 * Internal Perimeter = 14.0 m
 * Diagonal = 5.0 m
 */
export function createRectangleRoom(params?: Partial<RectangleParams>): Room {
  const width = params?.widthMeters ?? 4.0;
  const length = params?.lengthMeters ?? 3.0;
  const thickness = params?.wallThicknessMeters ?? 0.15;
  const roomId = params?.roomId ?? 'room-rect-default';
  const roomName = params?.roomName ?? 'Sala Retangular';

  if (width <= 0 || length <= 0) {
    throw new Error(`Rectangle dimensions must be positive (width: ${width}, length: ${length})`);
  }

  const v0Id = `${roomId}-v0`;
  const v1Id = `${roomId}-v1`;
  const v2Id = `${roomId}-v2`;
  const v3Id = `${roomId}-v3`;

  const vertices: Vertex[] = [
    { id: v0Id, position: { x: 0, y: 0 } },
    { id: v1Id, position: { x: width, y: 0 } },
    { id: v2Id, position: { x: width, y: length } },
    { id: v3Id, position: { x: 0, y: length } },
  ];

  const walls: Wall[] = [
    {
      id: `${roomId}-w0`,
      startVertexId: v0Id,
      endVertexId: v1Id,
      thicknessMeters: thickness,
      measurementStatus: 'estimated',
    },
    {
      id: `${roomId}-w1`,
      startVertexId: v1Id,
      endVertexId: v2Id,
      thicknessMeters: thickness,
      measurementStatus: 'estimated',
    },
    {
      id: `${roomId}-w2`,
      startVertexId: v2Id,
      endVertexId: v3Id,
      thicknessMeters: thickness,
      measurementStatus: 'estimated',
    },
    {
      id: `${roomId}-w3`,
      startVertexId: v3Id,
      endVertexId: v0Id,
      thicknessMeters: thickness,
      measurementStatus: 'estimated',
    },
  ];

  const diagonalLength = Math.hypot(width, length);

  return {
    id: roomId,
    name: roomName,
    vertices,
    walls,
    openings: [],
    diagonals: [
      {
        id: `${roomId}-diag-0-2`,
        startVertexId: v0Id,
        endVertexId: v2Id,
        lengthMeters: diagonalLength,
        confirmed: false,
      },
    ],
    measurements: [],
    constraints: [],
    geometryStatus: 'estimated',
  };
}
