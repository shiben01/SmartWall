export interface PaintColor {
  _id?: string;
  name: string;
  code: string;
  hex: string;
  rgb?: { r: number; g: number; b: number };
  finish: 'matte' | 'eggshell' | 'satin' | 'semi-gloss' | 'high-gloss';
  category: 'Interior' | 'Exterior' | 'Designer Collection' | 'Accent' | 'All-Purpose';
  shadeFamily: 'Whites & Off-Whites' | 'Neutrals & Beiges' | 'Grays' | 'Blues' | 'Greens' | 'Warm Yellows & Oranges' | 'Reds & Corals' | 'Darks & Charcoals' | 'Pastels';
  description?: string;
  popularity?: number;
  isTrending?: boolean;
  brandCollection?: string;
}
