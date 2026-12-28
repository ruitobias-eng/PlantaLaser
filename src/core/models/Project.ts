import { Room } from './Room';

export interface Project {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly createdAt: number;
  readonly updatedAt: number;
  readonly rooms: readonly Room[];
  readonly canonicalUnit: 'm' | 'cm' | 'mm' | 'in' | 'ft';
}
