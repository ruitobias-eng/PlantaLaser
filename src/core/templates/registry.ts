import { Room } from '../models/Room';
import { createRectangleRoom, RectangleParams } from './rectangle';
import { createLShapeRoom, LShapeParams } from './lShape';

export type TemplateType = 'rectangle' | 'l_shape';

export interface TemplateMetadata {
  readonly id: TemplateType;
  readonly name: string;
  readonly description: string;
  readonly defaultWallsCount: number;
}

export const TEMPLATE_REGISTRY: readonly TemplateMetadata[] = [
  {
    id: 'rectangle',
    name: 'Retângulo',
    description: 'Ambiente retangular padrão de 4 lados e ângulos retos.',
    defaultWallsCount: 4,
  },
  {
    id: 'l_shape',
    name: 'Ambiente em L',
    description: 'Ambiente ortogonal com recorte de canto formando 6 paredes.',
    defaultWallsCount: 6,
  },
];

export function instantiateTemplate(
  type: TemplateType,
  options?: RectangleParams | LShapeParams
): Room {
  switch (type) {
    case 'rectangle':
      return createRectangleRoom(options as RectangleParams);
    case 'l_shape':
      return createLShapeRoom(options as LShapeParams);
    default:
      throw new Error(`Unknown template type: ${type}`);
  }
}
