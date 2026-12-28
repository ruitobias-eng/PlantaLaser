export type OpeningType = 'door' | 'window' | 'passage';

export interface Opening {
  readonly id: string;
  readonly wallId: string;
  readonly type: OpeningType;
  readonly offsetMeters: number;
  readonly widthMeters: number;
  readonly heightMeters: number;
  readonly sillHeightMeters?: number;
}
