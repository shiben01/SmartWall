# Smart Wall Paint Visualizer

> **A Production-Quality Virtual Room Paint & Design Preview Web Application**  
> Built with the **MEAN Stack** (MongoDB, Express.js, Angular, Node.js) in collaboration with **Unified Mentor**.  
> Reference standard: *Behr Paint Visualizer*.

---

## 1. Problem Statement & Objectives

### Problem
- Homeowners, interior designers, and painters struggle to visualize how paint colors look on real walls under natural lighting.
- Traditional paper shade cards do not reflect real room shadows, ambient daylight, and wall textures.
- Color choice errors lead to customer dissatisfaction and costly, labor-intensive repainting.

### Objectives
- **Accurate Real-World Preview:** Allow users to upload room photos, segment wall boundaries, and preview paint shades with authentic diffuse and specular lighting preservation.
- **Dual-Tone Wall Capability:** Paint multiple distinct wall sections with complementary color schemes or wallpaper textures.
- **Before / After Comparison:** Compare original vs painted states using an interactive split slider and quick toggle.
- **Save & Share:** Save projects to a personalized gallery with design trials (Trial A vs Trial B) and download high-resolution exports.

---

## 2. Tech Stack

- **Frontend:** Angular 19 (TypeScript, Standalone Components, Reactive Forms, Signals, SCSS, HTML5 Canvas)
- **Backend:** Node.js, Express.js, RESTful Architecture, JWT Authentication, Multer file upload validation
- **Database:** MongoDB with Mongoose (with embedded zero-download in-memory fallback for instant setup)
- **Deployment:** Multi-stage Docker, AWS App Runner/ECS/EC2 configs, Vercel configuration (`vercel.json`), Netlify configuration (`netlify.toml`)

---

## 3. Architecture & Modular Structure

```
SmartWall/
├── backend/
│   ├── src/
│   │   ├── config/          # db.js (MongoDB + fallback), jwt.js, inMemoryDb.js
│   │   ├── controllers/     # auth, project, color, pattern, admin, upload
│   │   ├── middleware/      # auth (JWT & RBAC), upload (multer type/size filter)
│   │   ├── models/          # User, Project, Color, Pattern, ActivityLog, SystemSetting
│   │   ├── routes/          # auth, project, color, pattern, admin, upload
│   │   ├── seeds/           # 30 designer colors, 5 patterns, admin & demo seeds
│   │   └── server.js        # Express app, static routes, SPA router fallback
│   ├── samples/             # Bundled SVG sample rooms (living room, bedroom, kitchen)
│   ├── uploads/             # Storage for uploaded room photos and custom textures
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── guards/         # authGuard, adminGuard
│   │   │   │   ├── interceptors/   # jwtInterceptor
│   │   │   │   ├── models/         # user, project, color, pattern, analytics
│   │   │   │   └── services/       # auth, project, color, pattern, upload, admin, canvas-render
│   │   │   ├── pages/
│   │   │   │   ├── home/           # Landing page + How to Use Tutorial
│   │   │   │   ├── register/       # User registration with validation
│   │   │   │   ├── login/          # Login + quick demo credential shortcuts
│   │   │   │   ├── studio/
│   │   │   │   │   ├── upload/     # Step 1: Room photo upload & sample rooms
│   │   │   │   │   ├── select/     # Step 2: Polygon & Brush wall mask editor
│   │   │   │   │   └── preview/    # Step 3: Color palette, finish shaders, before/after slider
│   │   │   │   ├── projects/       # Saved Designs gallery (edit, copy, download, delete)
│   │   │   │   ├── favourites/     # Bookmarked shades, patterns & user profile
│   │   │   │   └── admin/
│   │   │   │       ├── admin.component      # Catalog & user management
│   │   │   │       └── analytics/           # KPI dashboard & chart telemetry
│   │   │   ├── shared/components/  # Navbar, Footer
│   │   │   ├── app.routes.ts       # Route definitions & guards
│   │   │   └── app.config.ts       # HTTP client & interceptor wiring
│   │   ├── styles.scss             # Design system & theme
│   │   └── index.html
│   ├── angular.json
│   └── package.json
├── Dockerfile                      # Production multi-stage container
├── docker-compose.yml              # Local containerized orchestration
├── vercel.json                     # Vercel deployment spec
├── netlify.toml                    # Netlify deployment spec
├── DEPLOYMENT.md                   # Cloud deployment manual
└── package.json                    # Workspace root scripts
```

---

## 4. Key Features & Implementation Highlights

### 1. Canvas Selection Engine (Step 2)
- **Polygon Tool:** Click to plot wall corner coordinates, drag vertices to edit, snap to close path.
- **Brush Tool:** Freehand wall masking with customizable radius, opacity, and eraser mode.
- **Multi-Region Support:** Create labeled regions (e.g. "Main Accent Wall", "Left Wall", "Ceiling") for dual-tone painting.
- **History Control:** Full Undo / Redo stack and mask highlight toggle.

### 2. Realistic Paint & Finish Shader (Step 3)
- **Blend Modes:** Uses `multiply`, `overlay`, and `soft-light` composite operations so original room shadows, sunlight gradients, and textures remain visible, avoiding flat opaque fills.
- **Finish Simulation:**
  - *Matte:* Diffuse light absorption.
  - *Satin / Eggshell:* Gentle sheen.
  - *Glossy / High-Gloss:* Preserves and highlights specular reflections from windows and lamps.
- **Design Variations (Trials):** Switch between Trial 1 (Classic), Trial 2 (Warm Organic), and Trial 3 (Accent) without losing selection masks.
- **Before / After Comparison:**
  - Interactive split screen slider (drag handle left/right).
  - Quick toggle button (hold to view original room).

### 3. Admin Panel & Telemetry Dashboard
- Role-based access control (`Admin` vs `User`).
- Full CRUD for paint colors, shade families, and wall patterns.
- User management: toggle roles and deactivate accounts.
- KPI Analytics dashboard: simulation count, project metrics, shade family popularity chart, room type distribution chart, and audit feed.

---

## 5. Quick Start Instructions

### Prerequisites
- Node.js (v18+) and npm

### 1-Click Launch
From the project root:
```bash
npm start
```
The application will start on **`http://localhost:5000`** with the Angular SPA and backend API running together.

### Seeded Test Accounts
| Role | Email | Password |
|---|---|---|
| **Administrator** | `admin@smartwall.com` | `Admin@123` |
| **Standard User** | `demo@smartwall.com` | `Demo@123` |
*(Or register any new account; you can also test the visualizer without logging in!)*

---

## 6. Testing & API Verification

The backend provides a health check and RESTful endpoints:
```bash
curl http://localhost:5000/api/health
curl http://localhost:5000/api/colors
curl http://localhost:5000/api/patterns
```
