// Seed data for paint shades and wall patterns

const initialColors = [
  // Whites & Off-Whites
  { name: 'Pure Cotton White', code: 'SW-1001', hex: '#F7F8F5', finish: 'matte', category: 'Interior', shadeFamily: 'Whites & Off-Whites', description: 'Clean, radiant white that opens up any living space.', popularity: 98, isTrending: true },
  { name: 'Warm Alabaster', code: 'SW-1002', hex: '#EDE8DC', finish: 'eggshell', category: 'Interior', shadeFamily: 'Whites & Off-Whites', description: 'Soft, welcoming neutral white with warm undertones.', popularity: 95, isTrending: true },
  { name: 'Chantilly Mist', code: 'SW-1003', hex: '#F0EFEA', finish: 'satin', category: 'Interior', shadeFamily: 'Whites & Off-Whites', description: 'Classic refined gallery white suitable for all trims and walls.', popularity: 82 },
  { name: 'Antique Ivory', code: 'SW-1004', hex: '#EBE3D5', finish: 'matte', category: 'Interior', shadeFamily: 'Whites & Off-Whites', description: 'Timeless ivory white with subtle heritage warmth.', popularity: 75 },

  // Neutrals & Beiges
  { name: 'Serene Greige', code: 'SW-2001', hex: '#D6CFC7', finish: 'matte', category: 'Interior', shadeFamily: 'Neutrals & Beiges', description: 'Perfect balance between gray and beige, ideal for modern interiors.', popularity: 96, isTrending: true },
  { name: 'Warm Sand Dune', code: 'SW-2002', hex: '#D9C8B4', finish: 'eggshell', category: 'Interior', shadeFamily: 'Neutrals & Beiges', description: 'Gentle earthy tone evoking natural sandstone textures.', popularity: 89 },
  { name: 'Toasted Almond', code: 'SW-2003', hex: '#CBB499', finish: 'matte', category: 'Interior', shadeFamily: 'Neutrals & Beiges', description: 'Cozy and inviting tone that complements wood furnishings.', popularity: 84 },
  { name: 'Oatmeal Whisper', code: 'SW-2004', hex: '#E4DDD3', finish: 'satin', category: 'Interior', shadeFamily: 'Neutrals & Beiges', description: 'Subtle linen-like hue that diffuses natural sunlight gracefully.', popularity: 79 },

  // Grays
  { name: 'Repose Slate', code: 'SW-3001', hex: '#9AA0A6', finish: 'matte', category: 'Interior', shadeFamily: 'Grays', description: 'Contemporary calm slate gray with balanced cool and warm accents.', popularity: 92, isTrending: true },
  { name: 'Urban Pewter', code: 'SW-3002', hex: '#70757A', finish: 'eggshell', category: 'Interior', shadeFamily: 'Grays', description: 'Sophisticated architectural gray for modern living spaces.', popularity: 86 },
  { name: 'Silver Whisper', code: 'SW-3003', hex: '#C4C7C5', finish: 'satin', category: 'Interior', shadeFamily: 'Grays', description: 'Light reflective gray creating an airy, spacious ambience.', popularity: 80 },
  { name: 'Charcoal Shadow', code: 'SW-3004', hex: '#444746', finish: 'semi-gloss', category: 'Accent', shadeFamily: 'Grays', description: 'Dramatic statement gray for modern feature walls.', popularity: 88, isTrending: true },

  // Blues
  { name: 'Oceanic Hale Navy', code: 'SW-4001', hex: '#1E3A5F', finish: 'matte', category: 'Accent', shadeFamily: 'Blues', description: 'Deep, luxurious navy blue that adds drama and depth to bedrooms.', popularity: 99, isTrending: true },
  { name: 'Coastal Breeze Blue', code: 'SW-4002', hex: '#7BA4B5', finish: 'eggshell', category: 'Interior', shadeFamily: 'Blues', description: 'Relaxing coastal tone with serene seaside warmth.', popularity: 88 },
  { name: 'Aegean Teal Oasis', code: 'SW-4003', hex: '#366472', finish: 'satin', category: 'Designer Collection', shadeFamily: 'Blues', description: 'Harmonious blend of blue-green that evokes tranquil waters.', popularity: 91, isTrending: true },
  { name: 'Skyway Serenity', code: 'SW-4004', hex: '#B8D4E3', finish: 'matte', category: 'Interior', shadeFamily: 'Blues', description: 'Gentle pastel blue that enhances light in small rooms.', popularity: 77 },

  // Greens
  { name: 'Sage Heritage', code: 'SW-5001', hex: '#879782', finish: 'matte', category: 'Interior', shadeFamily: 'Greens', description: 'Calming organic sage green bringing nature right indoors.', popularity: 97, isTrending: true },
  { name: 'Olive Sanctuary', code: 'SW-5002', hex: '#5E6B4F', finish: 'eggshell', category: 'Designer Collection', shadeFamily: 'Greens', description: 'Earthy, rich olive tone that anchors dining and study rooms.', popularity: 85 },
  { name: 'Forest Emerald', code: 'SW-5003', hex: '#264E36', finish: 'satin', category: 'Accent', shadeFamily: 'Greens', description: 'Stately dark green for moody luxury and reading nooks.', popularity: 93, isTrending: true },
  { name: 'Eucalyptus Mist', code: 'SW-5004', hex: '#B5C4B1', finish: 'matte', category: 'Interior', shadeFamily: 'Greens', description: 'Airy botanical green with subtle silver undertones.', popularity: 81 },

  // Warm Yellows & Oranges
  { name: 'Tuscan Sunbeam', code: 'SW-6001', hex: '#E9C46A', finish: 'eggshell', category: 'Interior', shadeFamily: 'Warm Yellows & Oranges', description: 'Radiant golden yellow that brings morning sunshine inside.', popularity: 83 },
  { name: 'Terracotta Hearth', code: 'SW-6002', hex: '#E76F51', finish: 'matte', category: 'Accent', shadeFamily: 'Warm Yellows & Oranges', description: 'Rich earthy terracotta reminiscent of Mediterranean clay.', popularity: 94, isTrending: true },
  { name: 'Spiced Honey Amber', code: 'SW-6003', hex: '#D4A373', finish: 'satin', category: 'Interior', shadeFamily: 'Warm Yellows & Oranges', description: 'Comforting honey tone that envelops rooms in gentle warmth.', popularity: 86 },

  // Reds & Corals
  { name: 'Burgundy Velvet', code: 'SW-7001', hex: '#6B2D38', finish: 'matte', category: 'Accent', shadeFamily: 'Reds & Corals', description: 'Opulent deep wine red that commands elegance.', popularity: 87 },
  { name: 'Coral Sunrise', code: 'SW-7002', hex: '#F48C74', finish: 'eggshell', category: 'Interior', shadeFamily: 'Reds & Corals', description: 'Playful and vibrant coral for creative studios and accents.', popularity: 82 },
  { name: 'Dusty Rose Blossom', code: 'SW-7003', hex: '#C99396', finish: 'matte', category: 'Interior', shadeFamily: 'Reds & Corals', description: 'Romantic dusty rose that brings understated elegance.', popularity: 90, isTrending: true },

  // Darks & Charcoals
  { name: 'Midnight Obsidian', code: 'SW-8001', hex: '#1C1E21', finish: 'matte', category: 'Accent', shadeFamily: 'Darks & Charcoals', description: 'Ultra-modern deep black charcoal for dramatic contrast.', popularity: 95, isTrending: true },
  { name: 'Iron Forge', code: 'SW-8002', hex: '#33373B', finish: 'semi-gloss', category: 'Accent', shadeFamily: 'Darks & Charcoals', description: 'Industrial dark slate finish providing high-definition contrast.', popularity: 89 },

  // Pastels
  { name: 'Lavender Haze', code: 'SW-9001', hex: '#D8CFE6', finish: 'matte', category: 'Interior', shadeFamily: 'Pastels', description: 'Dreamy pastel lavender promoting serenity and relaxation.', popularity: 84 },
  { name: 'Peach Sorbet', code: 'SW-9002', hex: '#FBD1B7', finish: 'eggshell', category: 'Interior', shadeFamily: 'Pastels', description: 'Delicate pastel peach for gentle warmth and cheer.', popularity: 78 }
];

// SVG Pattern Textures as base64 data URLs for immediate zero-dependency rendering!
const createSvgPatternDataUrl = (svgContent) => {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgContent)}`;
};

const brickSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="30" viewBox="0 0 60 30">
  <rect width="60" height="30" fill="#B35446" />
  <rect x="0" y="0" width="29" height="13" fill="#C26051" />
  <rect x="31" y="0" width="29" height="13" fill="#BC594B" />
  <rect x="0" y="15" width="14" height="13" fill="#A84C3F" />
  <rect x="16" y="15" width="28" height="13" fill="#BD5B4D" />
  <rect x="46" y="15" width="14" height="13" fill="#A4483B" />
  <line x1="0" y1="14" x2="60" y2="14" stroke="#E2DCD5" stroke-width="2"/>
  <line x1="0" y1="29" x2="60" y2="29" stroke="#E2DCD5" stroke-width="2"/>
  <line x1="30" y1="0" x2="30" y2="14" stroke="#E2DCD5" stroke-width="2"/>
  <line x1="15" y1="14" x2="15" y2="29" stroke="#E2DCD5" stroke-width="2"/>
  <line x1="45" y1="14" x2="45" y2="29" stroke="#E2DCD5" stroke-width="2"/>
</svg>`;

const shiplapSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40" viewBox="0 0 80 40">
  <rect width="80" height="40" fill="#E8E2D9" />
  <line x1="0" y1="20" x2="80" y2="20" stroke="#7D7468" stroke-width="2"/>
  <line x1="0" y1="40" x2="80" y2="40" stroke="#7D7468" stroke-width="2"/>
  <line x1="0" y1="10" x2="80" y2="10" stroke="#DCD5C9" stroke-width="1" stroke-dasharray="8 12"/>
  <line x1="0" y1="30" x2="80" y2="30" stroke="#DCD5C9" stroke-width="1" stroke-dasharray="12 16"/>
</svg>`;

const geometricSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
  <rect width="60" height="60" fill="#2E3D49" />
  <path d="M30 0 L60 30 L30 60 L0 30 Z" fill="none" stroke="#E0A96D" stroke-width="2" />
  <circle cx="30" cy="30" r="10" fill="none" stroke="#E0A96D" stroke-width="1.5" />
  <line x1="0" y1="0" x2="60" y2="60" stroke="#415B6E" stroke-width="1" />
  <line x1="60" y1="0" x2="0" y2="60" stroke="#415B6E" stroke-width="1" />
</svg>`;

const texturedPlasterSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50">
  <rect width="50" height="50" fill="#EFECE6" />
  <circle cx="12" cy="15" r="4" fill="#E2DDD5" opacity="0.6"/>
  <circle cx="38" cy="22" r="6" fill="#DDD7CE" opacity="0.5"/>
  <circle cx="24" cy="40" r="5" fill="#E5E1DA" opacity="0.7"/>
  <circle cx="42" cy="8" r="3" fill="#DDD6CC" opacity="0.5"/>
  <path d="M5 35 Q 15 25, 25 35 T 45 35" fill="none" stroke="#D5CEC4" stroke-width="1.5" opacity="0.4"/>
</svg>`;

const floralNatureSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="70" height="70" viewBox="0 0 70 70">
  <rect width="70" height="70" fill="#2D4030" />
  <path d="M35 15 C30 25, 20 28, 25 40 C30 52, 45 48, 48 35 C50 25, 40 18, 35 15 Z" fill="#4B6B50" opacity="0.8"/>
  <path d="M15 45 C18 55, 28 55, 30 65" stroke="#7BA082" stroke-width="2" fill="none"/>
  <circle cx="48" cy="25" r="5" fill="#C2D6C6" opacity="0.7"/>
</svg>`;

const initialPatterns = [
  {
    name: 'Modern Loft Exposed Brick',
    category: 'Brick & Stone',
    imageUrl: createSvgPatternDataUrl(brickSvg),
    thumbnailUrl: createSvgPatternDataUrl(brickSvg),
    repeat: 'repeat',
    defaultScale: 1.2,
    blendMode: 'multiply',
    description: 'Rustic urban brickwork texture, perfect for industrial and loft accent walls.',
    isFeatured: true
  },
  {
    name: 'Artisan Textured Plaster',
    category: 'Textured Plaster',
    imageUrl: createSvgPatternDataUrl(texturedPlasterSvg),
    thumbnailUrl: createSvgPatternDataUrl(texturedPlasterSvg),
    repeat: 'repeat',
    defaultScale: 1.0,
    blendMode: 'overlay',
    description: 'Subtle hand-troweled Venetian plaster texture adding tactile depth.',
    isFeatured: true
  },
  {
    name: 'Nordic Shiplap Wood Paneling',
    category: 'Wood & Shiplap',
    imageUrl: createSvgPatternDataUrl(shiplapSvg),
    thumbnailUrl: createSvgPatternDataUrl(shiplapSvg),
    repeat: 'repeat',
    defaultScale: 1.5,
    blendMode: 'multiply',
    description: 'Clean horizontal wooden shiplap boards for modern farmhouse styling.',
    isFeatured: true
  },
  {
    name: 'Art Deco Geometric Wallpaper',
    category: 'Geometric & Modern',
    imageUrl: createSvgPatternDataUrl(geometricSvg),
    thumbnailUrl: createSvgPatternDataUrl(geometricSvg),
    repeat: 'repeat',
    defaultScale: 1.0,
    blendMode: 'multiply',
    description: 'Opulent geometric lines in gilded bronze and midnight tones.',
    isFeatured: true
  },
  {
    name: 'Botanical Foliage Wallpaper',
    category: 'Floral & Nature',
    imageUrl: createSvgPatternDataUrl(floralNatureSvg),
    thumbnailUrl: createSvgPatternDataUrl(floralNatureSvg),
    repeat: 'repeat',
    defaultScale: 1.2,
    blendMode: 'multiply',
    description: 'Lush tropical botanicals bringing fresh indoor biophilic elegance.',
    isFeatured: false
  }
];

module.exports = {
  initialColors,
  initialPatterns
};
