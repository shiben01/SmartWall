import { Component, ElementRef, inject, OnInit, ViewChild, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../../core/services/project.service';
import { CanvasRenderService } from '../../../core/services/canvas-render.service';
import { WallRegion, Point, BrushStroke } from '../../../core/models/project.model';

interface HistoryState {
  regions: WallRegion[];
}

@Component({
  selector: 'app-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './select.component.html',
  styleUrls: ['./select.component.scss']
})
export class SelectComponent implements OnInit {
  @ViewChild('editorCanvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private projectService = inject(ProjectService);
  private canvasRenderService = inject(CanvasRenderService);
  private router = inject(Router);

  roomImage: HTMLImageElement | null = null;
  imageLoaded = false;

  // Active Tool: 'polygon' | 'brush' | 'rectangle' | 'circle' | 'corner'
  activeTool: 'polygon' | 'brush' | 'rectangle' | 'circle' | 'corner' = 'polygon';

  // Shape drawing state
  isDrawingShape = false;
  shapeStartPoint: Point | null = null;

  // 4-Corner Snap Tool state
  cornerStep = 0; // 0: Top-Left, 1: Top-Right, 2: Bottom-Right, 3: Bottom-Left
  hoverCoord: Point | null = null;
  enableEdgeSnapping = true;

  // Brush settings
  brushRadius: number = 25;
  brushMode: 'paint' | 'erase' = 'paint';
  isBrushing = false;
  currentBrushStroke: BrushStroke | null = null;

  // Polygon settings
  selectedPointIndex: number = -1;
  isDraggingPoint = false;
  draggedPointIndex = -1;

  // Wall Regions (Multi-Wall selection for dual-tone paint)
  regions: WallRegion[] = [];
  activeRegionIndex: number = 0;

  // Undo / Redo History
  history: HistoryState[] = [];
  historyIndex: number = -1;

  // Mask Preview Mode (highlights selected walls)
  showMaskPreview = false;

  // Canvas scaling & dimension
  canvasWidth = 1000;
  canvasHeight = 562;

  ngOnInit(): void {
    const draft = this.projectService.activeProject();
    if (!draft || !draft.originalImage) {
      this.projectService.initDraft('/samples/sample-living-room.jpg', 'living-room');
    }

    const currentDraft = this.projectService.activeProject()!;
    this.regions = currentDraft.wallSelection?.regions && currentDraft.wallSelection.regions.length > 0
      ? JSON.parse(JSON.stringify(currentDraft.wallSelection.regions))
      : [
          {
            id: 'reg-' + Date.now(),
            name: 'Wall 1 (Main Accent)',
            type: 'polygon',
            points: [],
            strokes: [],
            color: '#3B82F6'
          }
        ];

    this.saveHistory();
    this.loadImage(currentDraft.originalImage);
  }

  loadImage(url: string): void {
    this.canvasRenderService.loadImage(url).then((img) => {
      this.roomImage = img;
      this.imageLoaded = true;

      const aspect = img.height / img.width;
      this.canvasWidth = 1000;
      this.canvasHeight = Math.round(1000 * aspect);

      // Normalize any legacy pixel coordinates
      this.regions.forEach(reg => {
        if (reg.points) {
          reg.points.forEach(pt => {
            if (pt.x > 1.05) {
              pt.x = Math.max(0, Math.min(1, pt.x / (pt.x > 1005 ? img.width : 1000)));
            }
            if (pt.y > 1.05) {
              pt.y = Math.max(0, Math.min(1, pt.y / (pt.y > 1005 ? img.height : this.canvasHeight)));
            }
          });
        }
        if (reg.strokes) {
          reg.strokes.forEach(s => {
            if (s.points) {
              s.points.forEach(pt => {
                if (pt.x > 1.05) pt.x = Math.max(0, Math.min(1, pt.x / 1000));
                if (pt.y > 1.05) pt.y = Math.max(0, Math.min(1, pt.y / this.canvasHeight));
              });
            }
            if (s.radius > 1) {
              s.radius = s.radius / 1000;
            }
          });
        }
      });

      setTimeout(() => this.redrawCanvas(), 50);
    }).catch(err => {
      console.error('Error loading room image:', err);
    });
  }

  get activeRegion(): WallRegion {
    if (!this.regions[this.activeRegionIndex]) {
      this.activeRegionIndex = 0;
    }
    return this.regions[this.activeRegionIndex];
  }

  // --- REGION MANAGEMENT ---
  addRegion(): void {
    const newIdx = this.regions.length + 1;
    const colors = ['#3B82F6', '#10B981', '#E76F51', '#8B5CF6', '#F59E0B', '#06B6D4'];
    const color = colors[this.regions.length % colors.length];

    const newRegion: WallRegion = {
      id: 'reg-' + Date.now(),
      name: `Wall ${newIdx} (${newIdx === 2 ? 'Side Wall' : 'Trim / Feature'})`,
      type: 'polygon',
      points: [],
      strokes: [],
      color
    };

    this.regions.push(newRegion);
    this.activeRegionIndex = this.regions.length - 1;
    this.saveHistory();
    this.redrawCanvas();
  }

  selectRegion(index: number): void {
    this.activeRegionIndex = index;
    this.selectedPointIndex = -1;
    this.cornerStep = 0;
    this.redrawCanvas();
  }

  deleteRegion(index: number): void {
    if (this.regions.length <= 1) {
      this.regions[0].points = [];
      this.regions[0].strokes = [];
      this.saveHistory();
      this.redrawCanvas();
      return;
    }

    this.regions.splice(index, 1);
    this.activeRegionIndex = Math.max(0, index - 1);
    this.saveHistory();
    this.redrawCanvas();
  }

  // --- TOOL SELECTION ---
  setTool(tool: 'polygon' | 'brush' | 'rectangle' | 'circle' | 'corner'): void {
    this.activeTool = tool;
    this.activeRegion.type = tool === 'brush' ? 'brush' : 'polygon';
    this.selectedPointIndex = -1;
    this.cornerStep = 0;
    this.redrawCanvas();
  }

  setBrushMode(mode: 'paint' | 'erase'): void {
    this.brushMode = mode;
  }

  // --- PRESET QUICK WALL BOUNDARIES ---
  applyPresetWall(type: 'center' | 'left' | 'right' | 'full'): void {
    const reg = this.activeRegion;
    reg.type = 'polygon';

    if (type === 'center') {
      reg.points = [
        { x: 0.18, y: 0.12 },
        { x: 0.82, y: 0.12 },
        { x: 0.82, y: 0.82 },
        { x: 0.18, y: 0.82 }
      ];
    } else if (type === 'left') {
      reg.points = [
        { x: 0.0, y: 0.0 },
        { x: 0.22, y: 0.12 },
        { x: 0.22, y: 0.82 },
        { x: 0.0, y: 1.0 }
      ];
    } else if (type === 'right') {
      reg.points = [
        { x: 0.78, y: 0.12 },
        { x: 1.0, y: 0.0 },
        { x: 1.0, y: 1.0 },
        { x: 0.78, y: 0.82 }
      ];
    } else if (type === 'full') {
      reg.points = [
        { x: 0.0, y: 0.0 },
        { x: 1.0, y: 0.0 },
        { x: 1.0, y: 1.0 },
        { x: 0.0, y: 1.0 }
      ];
    }

    this.saveHistory();
    this.redrawCanvas();
  }

  // --- COORDINATE MAPPING & SNAPPING ---
  getNormalizedCoordinates(event: MouseEvent): Point {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    let normX = (event.clientX - rect.left) / rect.width;
    let normY = (event.clientY - rect.top) / rect.height;

    // Edge snapping
    if (this.enableEdgeSnapping) {
      if (normX < 0.02) normX = 0;
      if (normX > 0.98) normX = 1;
      if (normY < 0.02) normY = 0;
      if (normY > 0.98) normY = 1;
    }

    return {
      x: Math.max(0, Math.min(1, normX)),
      y: Math.max(0, Math.min(1, normY))
    };
  }

  getPixelCoordinates(event: MouseEvent): Point {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  }

  // --- MOUSE EVENTS ---
  onCanvasMouseDown(event: MouseEvent): void {
    const normCoords = this.getNormalizedCoordinates(event);
    const pixelCoords = this.getPixelCoordinates(event);
    const reg = this.activeRegion;
    reg.points = reg.points || [];

    if (this.activeTool === 'polygon') {
      // Check if clicking existing vertex handle to drag
      const clickedIdx = reg.points.findIndex(p => {
        const px = this.canvasRenderService.toPixelPoint(p, this.canvasWidth, this.canvasHeight);
        return Math.hypot(px.x - pixelCoords.x, px.y - pixelCoords.y) <= 14;
      });

      if (clickedIdx > -1) {
        this.isDraggingPoint = true;
        this.draggedPointIndex = clickedIdx;
        this.selectedPointIndex = clickedIdx;
        this.redrawCanvas();
        return;
      }

      // If clicking near first vertex and polygon has >= 3 points, close it
      if (reg.points.length >= 3) {
        const firstPixel = this.canvasRenderService.toPixelPoint(reg.points[0], this.canvasWidth, this.canvasHeight);
        if (Math.hypot(firstPixel.x - pixelCoords.x, firstPixel.y - pixelCoords.y) <= 16) {
          this.selectedPointIndex = -1;
          this.saveHistory();
          this.redrawCanvas();
          return;
        }
      }

      // Add new vertex
      reg.points.push(normCoords);
      this.selectedPointIndex = reg.points.length - 1;
      this.saveHistory();
      this.redrawCanvas();
    } else if (this.activeTool === 'rectangle' || this.activeTool === 'circle') {
      this.isDrawingShape = true;
      this.shapeStartPoint = normCoords;
      reg.points = [normCoords];
      this.redrawCanvas();
    } else if (this.activeTool === 'corner') {
      // 4-Corner Snap Tool (Click corners: TL -> TR -> BR -> BL)
      if (this.cornerStep === 0) {
        reg.points = [normCoords];
        this.cornerStep = 1;
      } else if (this.cornerStep === 1) {
        reg.points.push(normCoords);
        this.cornerStep = 2;
      } else if (this.cornerStep === 2) {
        reg.points.push(normCoords);
        this.cornerStep = 3;
      } else if (this.cornerStep === 3) {
        reg.points.push(normCoords);
        this.cornerStep = 0; // complete quad
        this.activeTool = 'polygon'; // switch to editable polygon
      }
      this.saveHistory();
      this.redrawCanvas();
    } else if (this.activeTool === 'brush') {
      this.isBrushing = true;
      reg.strokes = reg.strokes || [];
      this.currentBrushStroke = {
        points: [normCoords],
        radius: this.brushRadius / this.canvasWidth,
        mode: this.brushMode
      };
      reg.strokes.push(this.currentBrushStroke);
      this.redrawCanvas();
    }
  }

  onCanvasMouseMove(event: MouseEvent): void {
    const normCoords = this.getNormalizedCoordinates(event);
    this.hoverCoord = normCoords;
    const reg = this.activeRegion;

    if (this.activeTool === 'polygon' && this.isDraggingPoint && this.draggedPointIndex > -1) {
      reg.points[this.draggedPointIndex] = normCoords;
      this.redrawCanvas();
    } else if (this.activeTool === 'rectangle' && this.isDrawingShape && this.shapeStartPoint) {
      const minX = Math.min(this.shapeStartPoint.x, normCoords.x);
      const maxX = Math.max(this.shapeStartPoint.x, normCoords.x);
      const minY = Math.min(this.shapeStartPoint.y, normCoords.y);
      const maxY = Math.max(this.shapeStartPoint.y, normCoords.y);

      reg.points = [
        { x: minX, y: minY },
        { x: maxX, y: minY },
        { x: maxX, y: maxY },
        { x: minX, y: maxY }
      ];
      this.redrawCanvas();
    } else if (this.activeTool === 'circle' && this.isDrawingShape && this.shapeStartPoint) {
      const centerX = (this.shapeStartPoint.x + normCoords.x) / 2;
      const centerY = (this.shapeStartPoint.y + normCoords.y) / 2;
      const rx = Math.abs(normCoords.x - this.shapeStartPoint.x) / 2;
      const ry = Math.abs(normCoords.y - this.shapeStartPoint.y) / 2;

      const circlePoints: Point[] = [];
      const numSegments = 24;
      for (let i = 0; i < numSegments; i++) {
        const theta = (i / numSegments) * Math.PI * 2;
        circlePoints.push({
          x: Math.max(0, Math.min(1, centerX + rx * Math.cos(theta))),
          y: Math.max(0, Math.min(1, centerY + ry * Math.sin(theta)))
        });
      }
      reg.points = circlePoints;
      this.redrawCanvas();
    } else if (this.activeTool === 'corner') {
      this.redrawCanvas();
    } else if (this.activeTool === 'brush' && this.isBrushing && this.currentBrushStroke) {
      this.currentBrushStroke.points.push(normCoords);
      this.redrawCanvas();
    }
  }

  @HostListener('window:mouseup')
  onCanvasMouseUp(): void {
    if (this.isDraggingPoint) {
      this.isDraggingPoint = false;
      this.draggedPointIndex = -1;
      this.saveHistory();
    }

    if (this.isDrawingShape) {
      this.isDrawingShape = false;
      this.shapeStartPoint = null;
      this.saveHistory();
      // Keep shape points as editable vertices
    }

    if (this.isBrushing) {
      this.isBrushing = false;
      this.currentBrushStroke = null;
      this.saveHistory();
    }
  }

  deleteSelectedPoint(): void {
    if (this.selectedPointIndex > -1 && this.activeRegion.points) {
      this.activeRegion.points.splice(this.selectedPointIndex, 1);
      this.selectedPointIndex = -1;
      this.saveHistory();
      this.redrawCanvas();
    }
  }

  closePolygon(): void {
    this.selectedPointIndex = -1;
    this.redrawCanvas();
  }

  clearActiveRegion(): void {
    this.activeRegion.points = [];
    this.activeRegion.strokes = [];
    this.cornerStep = 0;
    this.saveHistory();
    this.redrawCanvas();
  }

  clearAllRegions(): void {
    this.regions.forEach(r => {
      r.points = [];
      r.strokes = [];
    });
    this.cornerStep = 0;
    this.saveHistory();
    this.redrawCanvas();
  }

  // --- UNDO / REDO ---
  saveHistory(): void {
    this.history = this.history.slice(0, this.historyIndex + 1);
    this.history.push({
      regions: JSON.parse(JSON.stringify(this.regions))
    });
    this.historyIndex = this.history.length - 1;
  }

  undo(): void {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      this.regions = JSON.parse(JSON.stringify(this.history[this.historyIndex].regions));
      this.redrawCanvas();
    }
  }

  redo(): void {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex++;
      this.regions = JSON.parse(JSON.stringify(this.history[this.historyIndex].regions));
      this.redrawCanvas();
    }
  }

  toggleMaskPreview(): void {
    this.showMaskPreview = !this.showMaskPreview;
    this.redrawCanvas();
  }

  // --- REDRAW PIPELINE ---
  redrawCanvas(): void {
    if (!this.canvasRef || !this.roomImage) return;

    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d')!;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw base room image
    ctx.drawImage(this.roomImage, 0, 0, canvas.width, canvas.height);

    // 2. Render all wall regions
    this.regions.forEach((region, idx) => {
      const isActive = idx === this.activeRegionIndex;
      const strokeColor = region.color || '#3B82F6';
      const fillColor = this.showMaskPreview
        ? (isActive ? 'rgba(59, 130, 246, 0.55)' : 'rgba(16, 185, 129, 0.45)')
        : (isActive ? 'rgba(59, 130, 246, 0.28)' : 'rgba(156, 163, 175, 0.22)');

      // Draw Polygon / Shape
      if (region.points && region.points.length > 0) {
        this.canvasRenderService.drawPolygonWithHandles(
          ctx,
          region.points,
          region.points.length > 2,
          isActive ? this.selectedPointIndex : -1,
          strokeColor,
          fillColor,
          this.canvasWidth,
          this.canvasHeight
        );
      }

      // Draw Brush Strokes
      if (region.strokes && region.strokes.length > 0) {
        this.canvasRenderService.drawBrushStrokes(
          ctx,
          region.strokes,
          this.canvasWidth,
          this.canvasHeight,
          fillColor
        );
      }
    });

    // 3. Draw live Corner Snap Guide line if using 4-Corner Tool
    if (this.activeTool === 'corner' && this.hoverCoord && this.activeRegion.points?.length > 0) {
      const lastPt = this.activeRegion.points[this.activeRegion.points.length - 1];
      const p1 = this.canvasRenderService.toPixelPoint(lastPt, this.canvasWidth, this.canvasHeight);
      const p2 = this.canvasRenderService.toPixelPoint(this.hoverCoord, this.canvasWidth, this.canvasHeight);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.strokeStyle = '#FF5722';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();

      // Corner target crosshair
      ctx.beginPath();
      ctx.arc(p2.x, p2.y, 8, 0, Math.PI * 2);
      ctx.strokeStyle = '#FF5722';
      ctx.stroke();
      ctx.restore();
    }
  }

  // --- PROCEED TO PREVIEW STEP ---
  proceedToPreview(): void {
    const draft = this.projectService.activeProject()!;
    draft.wallSelection = {
      regions: this.regions
    };
    this.projectService.activeProject.set(draft);
    this.router.navigate(['/studio/preview']);
  }
}
