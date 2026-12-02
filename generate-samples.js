const fs = require('fs');
const path = require('path');

const sampleLivingSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="wallGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E8E4DD"/>
      <stop offset="50%" stop-color="#DAD5CC"/>
      <stop offset="100%" stop-color="#C5BFB5"/>
    </linearGradient>
    <linearGradient id="floorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#A57D52"/>
      <stop offset="40%" stop-color="#8B633C"/>
      <stop offset="100%" stop-color="#6F4D2B"/>
    </linearGradient>
    <linearGradient id="windowLight" x1="0%" y1="0%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.0"/>
    </linearGradient>
    <filter id="shadow" x="-5%" y="-5%" width="115%" height="115%">
      <feDropShadow dx="0" dy="15" stdDeviation="15" flood-color="#000000" flood-opacity="0.35"/>
    </filter>
  </defs>

  <!-- Ceiling -->
  <polygon points="0,0 1280,0 1050,90 230,90" fill="#F4F2EE"/>
  <line x1="230" y1="90" x2="1050" y2="90" stroke="#DDD7CE" stroke-width="2"/>

  <!-- Left Wall -->
  <polygon points="0,0 230,90 230,590 0,720" fill="#DDD7CD"/>

  <!-- Right Wall -->
  <polygon points="1280,0 1050,90 1050,590 1280,720" fill="#D2CCC0"/>

  <!-- Main Accent Wall (Center) -->
  <polygon id="main-wall" points="230,90 1050,90 1050,590 230,590" fill="url(#wallGrad)"/>

  <!-- Window on Left Wall -->
  <polygon points="30,140 180,180 180,480 30,530" fill="#BCE0FD" opacity="0.85"/>
  <polygon points="30,140 180,180 180,480 30,530" fill="none" stroke="#FFFFFF" stroke-width="6"/>
  <line x1="105" y1="160" x2="105" y2="505" stroke="#FFFFFF" stroke-width="4"/>
  <line x1="30" y1="335" x2="180" y2="330" stroke="#FFFFFF" stroke-width="4"/>

  <!-- Sunlight beam from window onto center wall -->
  <polygon points="180,180 520,130 780,590 350,590" fill="url(#windowLight)"/>

  <!-- Hardwood Floor -->
  <polygon points="0,720 230,590 1050,590 1280,720" fill="url(#floorGrad)"/>
  <!-- Floor Planks -->
  <line x1="100" y1="720" x2="310" y2="590" stroke="#5E4023" stroke-width="2" opacity="0.6"/>
  <line x1="320" y1="720" x2="480" y2="590" stroke="#5E4023" stroke-width="2" opacity="0.6"/>
  <line x1="640" y1="720" x2="640" y2="590" stroke="#5E4023" stroke-width="2" opacity="0.6"/>
  <line x1="960" y1="720" x2="800" y2="590" stroke="#5E4023" stroke-width="2" opacity="0.6"/>
  <line x1="1180" y1="720" x2="970" y2="590" stroke="#5E4023" stroke-width="2" opacity="0.6"/>

  <!-- Area Rug -->
  <polygon points="320,685 450,605 830,605 960,685" fill="#EAE5DC" filter="url(#shadow)"/>
  <polygon points="340,680 460,610 820,610 940,680" fill="none" stroke="#C5BCAD" stroke-width="3" stroke-dasharray="10 8"/>

  <!-- Modern Sofa in foreground -->
  <g filter="url(#shadow)">
    <!-- Sofa Base & Cushions -->
    <rect x="420" y="470" width="440" height="130" rx="18" fill="#3D454A"/>
    <rect x="440" y="440" width="400" height="70" rx="14" fill="#4B545A"/>
    <!-- Backrest Cushions -->
    <rect x="445" y="380" width="190" height="90" rx="12" fill="#525B62"/>
    <rect x="645" y="380" width="190" height="90" rx="12" fill="#525B62"/>
    <!-- Throw Pillows -->
    <rect x="455" y="430" width="70" height="70" rx="8" fill="#D4A373" transform="rotate(-8 455 430)"/>
    <rect x="755" y="430" width="70" height="70" rx="8" fill="#E76F51" transform="rotate(8 755 430)"/>
    <!-- Sofa Legs -->
    <rect x="440" y="600" width="12" height="24" rx="3" fill="#1C1E21"/>
    <rect x="828" y="600" width="12" height="24" rx="3" fill="#1C1E21"/>
  </g>

  <!-- Modern Wall Art on Center Wall -->
  <g filter="url(#shadow)">
    <rect x="520" y="160" width="240" height="150" rx="4" fill="#FFFFFF" stroke="#222222" stroke-width="6"/>
    <rect x="535" y="175" width="210" height="120" fill="#F8F6F0"/>
    <circle cx="640" cy="235" r="40" fill="#E9C46A" opacity="0.8"/>
    <path d="M570,265 C600,210 680,210 710,265" fill="none" stroke="#264E36" stroke-width="4"/>
  </g>

  <!-- Indoor Plant on Right -->
  <g filter="url(#shadow)">
    <polygon points="980,590 995,500 1035,500 1050,590" fill="#C58359"/>
    <!-- Plant Leaves -->
    <path d="M1015,500 Q 960,420 940,360 Q 990,410 1015,480" fill="#386641"/>
    <path d="M1015,500 Q 1040,410 1080,350 Q 1040,430 1015,480" fill="#2D5A35"/>
    <path d="M1015,490 Q 1015,380 1010,320 Q 1025,380 1015,480" fill="#477B52"/>
  </g>

  <!-- Floor Lamp on Left -->
  <g>
    <ellipse cx="290" cy="595" rx="35" ry="10" fill="#1C1E21"/>
    <line x1="290" y1="595" x2="310" y2="280" stroke="#1C1E21" stroke-width="5"/>
    <polygon points="275,280 345,280 365,220 255,220" fill="#FAF6EE" stroke="#1C1E21" stroke-width="3" filter="url(#shadow)"/>
  </g>
</svg>`;

const sampleBedroomSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bedWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#EAE7E1"/>
      <stop offset="100%" stop-color="#D5D0C7"/>
    </linearGradient>
    <linearGradient id="woodFloor" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#805D3B"/>
      <stop offset="100%" stop-color="#5E3E20"/>
    </linearGradient>
    <filter id="shadowBed" x="-5%" y="-5%" width="115%" height="115%">
      <feDropShadow dx="0" dy="12" stdDeviation="12" flood-color="#000000" flood-opacity="0.3"/>
    </filter>
  </defs>

  <!-- Ceiling -->
  <polygon points="0,0 1280,0 1100,80 180,80" fill="#F8F6F2"/>

  <!-- Left Wall -->
  <polygon points="0,0 180,80 180,590 0,720" fill="#DDD9D0"/>

  <!-- Right Wall -->
  <polygon points="1280,0 1100,80 1100,590 1280,720" fill="#D3CEC4"/>

  <!-- Main Headboard Wall -->
  <polygon id="bedroom-headboard-wall" points="180,80 1100,80 1100,590 180,590" fill="url(#bedWallGrad)"/>

  <!-- Floor -->
  <polygon points="0,720 180,590 1100,590 1280,720" fill="url(#woodFloor)"/>

  <!-- Large Cozy Bed -->
  <g filter="url(#shadowBed)">
    <!-- Wooden Headboard -->
    <rect x="360" y="270" width="560" height="190" rx="8" fill="#543C28" stroke="#3D2B1D" stroke-width="4"/>
    <!-- Pillows -->
    <rect x="400" y="380" width="150" height="80" rx="16" fill="#F5F3ED"/>
    <rect x="420" y="410" width="130" height="60" rx="14" fill="#E8DEC8"/>
    <rect x="730" y="380" width="150" height="80" rx="16" fill="#F5F3ED"/>
    <rect x="730" y="410" width="130" height="60" rx="14" fill="#E8DEC8"/>
    <!-- Mattress & Duvet Cover -->
    <polygon points="340,460 940,460 980,660 300,660" fill="#FAF8F5"/>
    <!-- Folded Blanket / Runner -->
    <polygon points="310,570 970,570 980,660 300,660" fill="#3D5A6C"/>
  </g>

  <!-- Nightstands -->
  <g filter="url(#shadowBed)">
    <rect x="220" y="440" width="110" height="150" rx="6" fill="#6A5038"/>
    <rect x="950" y="440" width="110" height="150" rx="6" fill="#6A5038"/>
    <!-- Lamps -->
    <polygon points="255,410 295,410 305,370 245,370" fill="#FFFBF0" stroke="#333" stroke-width="2"/>
    <line x1="275" y1="410" x2="275" y2="440" stroke="#333" stroke-width="4"/>
    <polygon points="985,410 1025,410 1035,370 975,370" fill="#FFFBF0" stroke="#333" stroke-width="2"/>
    <line x1="1005" y1="410" x2="1005" y2="440" stroke="#333" stroke-width="4"/>
  </g>

  <!-- Wall Sconces or Floating Shelves -->
  <rect x="480" y="170" width="320" height="16" rx="4" fill="#805D3B"/>
  <rect x="520" y="140" width="40" height="30" fill="#DDD5C7"/>
  <circle cx="640" cy="148" r="18" fill="#C58359"/>
</svg>`;

const sampleKitchenSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="kitchenWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#F2EFE9"/>
      <stop offset="100%" stop-color="#DCD7CC"/>
    </linearGradient>
    <linearGradient id="tileFloor" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9E9E9E"/>
      <stop offset="100%" stop-color="#616161"/>
    </linearGradient>
  </defs>

  <!-- Ceiling -->
  <polygon points="0,0 1280,0 1080,70 200,70" fill="#FAFAFA"/>

  <!-- Left Wall -->
  <polygon points="0,0 200,70 200,580 0,720" fill="#E0DDD5"/>

  <!-- Right Wall -->
  <polygon points="1280,0 1080,70 1080,580 1280,720" fill="#D6D1C7"/>

  <!-- Center Feature Wall -->
  <polygon id="kitchen-back-wall" points="200,70 1080,70 1080,580 200,580" fill="url(#kitchenWallGrad)"/>

  <!-- Floor -->
  <polygon points="0,720 200,580 1080,580 1280,720" fill="url(#tileFloor)"/>

  <!-- Kitchen Cabinets (Lower) -->
  <rect x="200" y="420" width="880" height="160" fill="#2E383F"/>
  <rect x="190" y="405" width="900" height="20" rx="3" fill="#FFFFFF" stroke="#CCCCCC" stroke-width="2"/>

  <!-- Kitchen Cabinets (Upper) -->
  <rect x="260" y="110" width="760" height="150" fill="#FAFAF8" stroke="#D1CEC5" stroke-width="4"/>
  <line x1="450" y1="110" x2="450" y2="260" stroke="#D1CEC5" stroke-width="2"/>
  <line x1="640" y1="110" x2="640" y2="260" stroke="#D1CEC5" stroke-width="2"/>
  <line x1="830" y1="110" x2="830" y2="260" stroke="#D1CEC5" stroke-width="2"/>

  <!-- Kitchen Island in foreground -->
  <g>
    <rect x="420" y="480" width="440" height="170" rx="10" fill="#3F4E58"/>
    <rect x="390" y="460" width="500" height="26" rx="4" fill="#F0EDE6" stroke="#CCC" stroke-width="2"/>
    <!-- Bar Stools -->
    <ellipse cx="480" cy="560" rx="30" ry="12" fill="#805D3B"/>
    <line x1="480" y1="565" x2="480" y2="670" stroke="#222" stroke-width="6"/>
    <ellipse cx="640" cy="560" rx="30" ry="12" fill="#805D3B"/>
    <line x1="640" y1="565" x2="640" y2="670" stroke="#222" stroke-width="6"/>
    <ellipse cx="800" cy="560" rx="30" ry="12" fill="#805D3B"/>
    <line x1="800" y1="565" x2="800" y2="670" stroke="#222" stroke-width="6"/>
  </g>

  <!-- Pendant Lights -->
  <line x1="530" y1="70" x2="530" y2="280" stroke="#1C1E21" stroke-width="3"/>
  <polygon points="505,320 555,320 540,280 520,280" fill="#C58359"/>
  <line x1="750" y1="70" x2="750" y2="280" stroke="#1C1E21" stroke-width="3"/>
  <polygon points="725,320 775,320 760,280 740,280" fill="#C58359"/>
</svg>`;

// Write to backend/samples and frontend/public/samples
const targets = [
  path.join(__dirname, 'backend/samples'),
  path.join(__dirname, 'frontend/public/samples')
];

for (const dir of targets) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'sample-living-room.jpg'), sampleLivingSvg);
  fs.writeFileSync(path.join(dir, 'sample-living-room.svg'), sampleLivingSvg);
  fs.writeFileSync(path.join(dir, 'sample-bedroom.jpg'), sampleBedroomSvg);
  fs.writeFileSync(path.join(dir, 'sample-bedroom.svg'), sampleBedroomSvg);
  fs.writeFileSync(path.join(dir, 'sample-kitchen.jpg'), sampleKitchenSvg);
  fs.writeFileSync(path.join(dir, 'sample-kitchen.svg'), sampleKitchenSvg);
}

console.log('Sample rooms created successfully in backend/samples and frontend/public/samples!');
