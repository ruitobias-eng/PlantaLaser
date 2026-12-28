import { Point2D } from '../models/Point2D';
import { Room } from '../models/Room';
import { distance2D } from '../geometry/distance';
import { calculatePolygonArea } from '../geometry/polygon';
import { isPolygonSelfIntersecting } from '../geometry/intersections';
import { NUMERICAL_EPSILON } from '../geometry/tolerances';

export interface RoomValidationReport {
  readonly isValid: boolean;
  readonly errors: readonly string[];
  readonly warnings: readonly string[];
  readonly calculatedArea: number;
  readonly calculatedPerimeter: number;
}

export function validateRoomGeometry(room: Room): RoomValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (room.vertices.length < 3) {
    errors.push(`Room must have at least 3 vertices (found ${room.vertices.length})`);
  }

  if (room.walls.length < 3) {
    errors.push(`Room must have at least 3 walls (found ${room.walls.length})`);
  }

  const vertexMap = new Map<string, Point2D>();
  for (const v of room.vertices) {
    if (vertexMap.has(v.id)) {
      errors.push(`Duplicate vertex ID: ${v.id}`);
    }
    vertexMap.set(v.id, v.position);
  }

  // Validate walls connectivity
  for (const wall of room.walls) {
    const p1 = vertexMap.get(wall.startVertexId);
    const p2 = vertexMap.get(wall.endVertexId);

    if (!p1 || !p2) {
      errors.push(`Wall ${wall.id} references missing vertex: ${wall.startVertexId} -> ${wall.endVertexId}`);
      continue;
    }

    const len = distance2D(p1, p2);
    if (len <= NUMERICAL_EPSILON) {
      errors.push(`Wall ${wall.id} has degenerate length (${len.toFixed(4)} m)`);
    }
  }

  const polygonPoints = room.vertices.map((v) => v.position);
  const area = calculatePolygonArea(polygonPoints);

  if (polygonPoints.length >= 3 && area <= NUMERICAL_EPSILON) {
    errors.push(`Room internal area is degenerate or zero (${area} m²)`);
  }

  if (isPolygonSelfIntersecting(polygonPoints)) {
    errors.push('Room boundary is self-intersecting.');
  }

  let perimeter = 0;
  for (let i = 0; i < polygonPoints.length; i++) {
    perimeter += distance2D(polygonPoints[i]!, polygonPoints[(i + 1) % polygonPoints.length]!);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    calculatedArea: area,
    calculatedPerimeter: perimeter,
  };
}
