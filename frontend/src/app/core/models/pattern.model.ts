export interface WallPattern {
  _id?: string;
  name: string;
  category: 'Wallpaper' | 'Textured Plaster' | 'Brick & Stone' | 'Wood & Shiplap' | 'Geometric & Modern' | 'Floral & Nature' | 'Stripe';
  imageUrl: string;
  thumbnailUrl?: string;
  repeat: 'repeat' | 'repeat-x' | 'repeat-y' | 'no-repeat';
  defaultScale: number;
  blendMode: 'multiply' | 'overlay' | 'soft-light' | 'normal';
  description?: string;
  isFeatured?: boolean;
}
