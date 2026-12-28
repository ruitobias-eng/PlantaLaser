import { Room } from '../models/Room';
import { Vertex } from '../models/Vertex';
import { Wall } from '../models/Wall';

export interface LShapeParams {
  readonly totalWidthMeters: number; // e.g. 5.0 m
  readonly totalLengthMeters: number; // e.g. 4.0 m
  readonly cutoutWidthMeters: number; // e.g. 2.0 m
  readonly cutoutLengthMeters: number; // e.g. 2.0 m
  readonly wallThicknessMeters?: number;
  readonly roomId?: string;
  readonly roomName?: string;
}

/**
 * Creates an L-shaped room by carving a rectangular cutout from the top-right corner.
 *
 * Example specification:
 * Total Width = 5.0 m, Total Length = 4.0 m
 * Cutout = 2.0 x 2.0 m
 *
 * Vertices (Internal boundary):
 *   v0: (0, 0)
 *   v1: (5, 0)
 *   v2: (5, 2)       (4 - 2 = 2)
 *   v3: (3, 2)       (5 - 2 = 3)
 *   v4: (3, 4)
 *   v5: (0, 4)
 *
 * Internal Area = (5 * 4) - (2 * 2) = 20 - 4 = 16.0 m²
 * Internal Perimeter = 5 + 2 + 2 + 2 + 3 + 4 = 18.0 m
 * 6 walls
 */
export function createLShapeRoom(params?: Partial<LShapeParams>): Room {
  const totalW = params?.totalWidthMeters ?? 5.0;
  const totalL = params?.totalLengthMeters ?? 4.0;
  const cutW = params?.cutoutWidthMeters ?? 2.0;
  const cutL = params?.cutoutLengthMeters ?? 2.0;
  const thickness = params?.wallThicknessMeters ?? 0.15;
  const roomId = params?.roomId ?? 'room-lshape-default';
  const roomName = params?.roomName ?? 'Ambiente em L';

  if (cutW >= totalW || cutL >= totalL) {
    throw new Error(
      `Cutout dimensions (${cutW}x${cutL}) must be strictly smaller than total dimensions (${totalW}x${totalL})`
    );
  }

  if (totalW <= 0 || totalL <= 0 || cutW <= 0 || cutL <= 0) {
    throw new Error('All L-shape dimensions must be strictly positive non-zero numbers');
  }

  const vIds = Array.from({ length: 6 }, (_, i) => `${roomId}-v${i}`);

  const vertices: Vertex[] = [
    { id: vIds[0]!, position: { x: 0, y: 0 } },
    { id: vIds[1]!, position: { x: totalW, y: 0 } },
    { id: vIds[2]!, position: { x: totalW, y: totalL - cutL } },
    { id: vIds[3]!, position: { x: totalW - cutW, y: totalL - cutL } },
    { id: vIds[4]!, position: { x: totalW - cutW, y: totalL } },
    { id: vIds[5]!, position: { x: 0, y: totalL } },
  ];

  const walls: Wall[] = [];
  for (let i = 0; i < 6; i++) {
    walls.push({
      id: `${roomId}-w${i}`,
      startVertexId: vIds[i]!,
      endVertexId: vIds[(i + 1) % 6]!,
      thicknessMeters: thickness,
      measurementStatus: 'estimated',
    });
  }

  return {
    id: roomId,
    name: roomName,
    vertices,
    walls,
    openings: [],
    diagonals: [],
    measurements: [],
    constraints: [],
    geometryStatus: 'estimated',
  };
}
