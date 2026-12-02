export interface Point {
  x: number;
  y: number;
}

export interface StrokePoint {
  x: number;
  y: number;
}

export interface BrushStroke {
  points: StrokePoint[];
  radius: number;
  mode: 'paint' | 'erase';
}

export interface WallRegion {
  id: string;
  name: string;
  type: 'polygon' | 'brush';
  points: Point[];
  strokes?: BrushStroke[];
  color?: string;
  area?: number;
}

export interface CustomColorConfig {
  name: string;
  hex: string;
  rgb?: { r: number; g: number; b: number };
  finish: 'matte' | 'eggshell' | 'satin' | 'semi-gloss' | 'high-gloss';
  opacity: number;
  brightness: number;
}

export interface LayerAssignment {
  regionId: string;
  colorId?: string | null;
  customColor: CustomColorConfig;
  patternId?: string | null;
  patternSettings?: {
    scale: number;
    repeat: string;
    opacity: number;
  };
  blendMode: 'multiply' | 'overlay' | 'soft-light' | 'hard-light' | 'color' | 'normal';
}

export interface DesignTrial {
  id: string;
  name: string;
  layers: LayerAssignment[];
  previewImage?: string;
  createdAt?: string;
}

export interface Project {
  _id?: string;
  userId?: string | any;
  title: string;
  roomType: 'living-room' | 'bedroom' | 'kitchen' | 'dining-room' | 'office' | 'bathroom' | 'exterior' | 'other';
  originalImage: string;
  thumbnailImage?: string;
  imageDimensions?: { width: number; height: number };
  wallSelection: {
    regions: WallRegion[];
    maskDataUrl?: string;
  };
  trials: DesignTrial[];
  activeTrialId: string;
  finalExportUrl?: string;
  isPublic?: boolean;
  createdAt?: string;
  updatedAt?: string;
}
