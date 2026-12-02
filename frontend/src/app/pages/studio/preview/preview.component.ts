import { Component, ElementRef, inject, OnInit, ViewChild, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../../core/services/project.service';
import { ColorService } from '../../../core/services/color.service';
import { PatternService } from '../../../core/services/pattern.service';
import { AuthService } from '../../../core/services/auth.service';
import { CanvasRenderService } from '../../../core/services/canvas-render.service';
import { Project, WallRegion, LayerAssignment, DesignTrial, CustomColorConfig } from '../../../core/models/project.model';
import { PaintColor } from '../../../core/models/color.model';
import { WallPattern } from '../../../core/models/pattern.model';

@Component({
  selector: 'app-preview',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './preview.component.html',
  styleUrls: ['./preview.component.scss']
})
export class PreviewComponent implements OnInit {
  @ViewChild('previewCanvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private projectService = inject(ProjectService);
  private colorService = inject(ColorService);
  private patternService = inject(PatternService);
  private authService = inject(AuthService);
  private canvasRenderService = inject(CanvasRenderService);
  private router = inject(Router);

  project!: Project;
  roomImage: HTMLImageElement | null = null;
  patternImages = new Map<string, HTMLImageElement>();

  // Design Trials
  trials: DesignTrial[] = [];
  activeTrialIndex: number = 0;

  // Selected Wall Region for Multi-Tone painting
  selectedRegionIndex: number = 0;

  // Catalog Data
  colors: PaintColor[] = [];
  patterns: WallPattern[] = [];
  activeTab: 'palette' | 'custom' | 'patterns' = 'palette';

  // Filters
  selectedShadeFamily: string = 'All';
  selectedFinishFilter: string = 'All';
  searchQuery: string = '';

  shadeFamilies = [
    'All',
    'Whites & Off-Whites',
    'Neutrals & Beiges',
    'Grays',
    'Blues',
    'Greens',
    'Warm Yellows & Oranges',
    'Reds & Corals',
    'Darks & Charcoals',
    'Pastels'
  ];

  // Before / After View Mode
  viewMode: 'split' | 'toggle' | 'side-by-side' = 'split';
  splitPosition: number = 0.5; // 0 to 1
  isDraggingSlider: boolean = false;
  showOriginalToggle: boolean = false;

  // Offscreen buffer for rendered painted room
  private renderedCanvas: HTMLCanvasElement = document.createElement('canvas');

  // Saving / notification state
  isSaving = false;
  saveSuccessMessage = '';
  saveErrorMessage = '';

  ngOnInit(): void {
    const draft = this.projectService.activeProject();
    if (!draft || !draft.originalImage) {
      // Default to sample living room
      this.projectService.initDraft('/samples/sample-living-room.jpg', 'living-room', [
        {
          id: 'reg-living-main',
          name: 'Main Accent Wall',
          type: 'polygon',
          points: [
            { x: 0.18, y: 0.12 },
            { x: 0.82, y: 0.12 },
            { x: 0.82, y: 0.82 },
            { x: 0.18, y: 0.82 }
          ],
          color: '#1E3A5F'
        }
      ]);
    }

    this.project = this.projectService.activeProject()!;
    this.initTrials();
    this.loadCatalog();
    this.loadRoomImage(this.project.originalImage);
  }

  initTrials(): void {
    if (!this.project.trials || this.project.trials.length === 0) {
      this.project.trials = [
        {
          id: 'trial-1',
          name: 'Trial 1 (Classic)',
          layers: this.buildDefaultLayers()
        }
      ];
    }
    this.trials = this.project.trials;
    this.activeTrialIndex = 0;

    // Ensure all regions have a layer in active trial
    this.ensureLayersExist();
  }

  buildDefaultLayers(): LayerAssignment[] {
    const regions = this.project.wallSelection?.regions || [];
    return regions.map((r, i) => ({
      regionId: r.id,
      colorId: null,
      customColor: {
        name: i === 0 ? 'Oceanic Hale Navy' : 'Serene Greige',
        hex: i === 0 ? '#1E3A5F' : '#D6CFC7',
        finish: 'matte',
        opacity: 0.85,
        brightness: 1.0
      },
      patternId: null,
      blendMode: 'multiply'
    }));
  }

  ensureLayersExist(): void {
    const trial = this.currentTrial;
    trial.layers = trial.layers || [];
    const regions = this.project.wallSelection?.regions || [];

    for (const region of regions) {
      if (!trial.layers.some(l => l.regionId === region.id)) {
        trial.layers.push({
          regionId: region.id,
          colorId: null,
          customColor: {
            name: 'Serene Greige',
            hex: '#D6CFC7',
            finish: 'matte',
            opacity: 0.85,
            brightness: 1.0
          },
          patternId: null,
          blendMode: 'multiply'
        });
      }
    }
  }

  get currentTrial(): DesignTrial {
    return this.trials[this.activeTrialIndex];
  }

  get currentLayer(): LayerAssignment {
    const region = this.currentRegion;
    if (!region) {
      return this.currentTrial.layers[0];
    }
    let layer = this.currentTrial.layers.find(l => l.regionId === region.id);
    if (!layer) {
      layer = {
        regionId: region.id,
        colorId: null,
        customColor: {
          name: 'Designer Shade',
          hex: '#3F51B5',
          finish: 'matte',
          opacity: 0.85,
          brightness: 1.0
        },
        patternId: null,
        blendMode: 'multiply'
      };
      this.currentTrial.layers.push(layer);
    }
    return layer;
  }

  get regions(): WallRegion[] {
    return this.project.wallSelection?.regions || [];
  }

  get currentRegion(): WallRegion {
    return this.regions[this.selectedRegionIndex] || this.regions[0];
  }

  // --- CATALOG LOADING ---
  loadCatalog(): void {
    this.colorService.getColors().subscribe({
      next: (res) => {
        if (res.success && res.colors) {
          this.colors = res.colors;
        }
      }
    });

    this.patternService.getPatterns().subscribe({
      next: (res) => {
        if (res.success && res.patterns) {
          this.patterns = res.patterns;
          // Preload pattern textures into Image objects
          this.patterns.forEach(p => {
            this.canvasRenderService.loadImage(p.imageUrl).then(img => {
              this.patternImages.set(p._id || p.name, img);
              this.redraw();
            }).catch(() => {});
          });
        }
      }
    });
  }

  loadRoomImage(url: string): void {
    this.canvasRenderService.loadImage(url).then(img => {
      this.roomImage = img;
      const aspect = img.height / img.width;
      this.renderedCanvas.width = 1000;
      this.renderedCanvas.height = Math.round(1000 * aspect);
      setTimeout(() => this.redraw(), 50);
    });
  }

  // --- PAINT & PATTERN SELECTION ---
  selectColor(color: PaintColor): void {
    const layer = this.currentLayer;
    layer.patternId = null;
    layer.colorId = color._id || null;
    layer.customColor = {
      name: color.name,
      hex: color.hex,
      finish: color.finish || 'matte',
      opacity: layer.customColor?.opacity ?? 0.85,
      brightness: layer.customColor?.brightness ?? 1.0
    };
    layer.blendMode = 'multiply';
    this.redraw();
  }

  selectPattern(pattern: WallPattern): void {
    const layer = this.currentLayer;
    layer.colorId = null;
    layer.patternId = pattern._id || pattern.name;
    layer.blendMode = pattern.blendMode || 'multiply';
    layer.patternSettings = {
      scale: pattern.defaultScale || 1.0,
      repeat: pattern.repeat || 'repeat',
      opacity: 0.9
    };
    this.redraw();
  }

  onCustomColorChange(): void {
    this.currentLayer.patternId = null;
    this.currentLayer.colorId = null;
    this.redraw();
  }

  onFinishChange(finish: any): void {
    this.currentLayer.customColor.finish = finish;
    this.redraw();
  }

  onOpacityChange(): void {
    this.redraw();
  }

  onBrightnessChange(): void {
    this.redraw();
  }

  onBlendModeChange(mode: any): void {
    this.currentLayer.blendMode = mode;
    this.redraw();
  }

  // --- MULTI-TRIAL WORKFLOW ---
  addTrial(): void {
    const count = this.trials.length + 1;
    const clonedLayers: LayerAssignment[] = JSON.parse(JSON.stringify(this.currentTrial.layers));

    const newTrial: DesignTrial = {
      id: 'trial-' + Date.now(),
      name: `Trial ${count} (Variant)`,
      layers: clonedLayers
    };

    this.trials.push(newTrial);
    this.activeTrialIndex = this.trials.length - 1;
    this.redraw();
  }

  switchTrial(index: number): void {
    this.activeTrialIndex = index;
    this.ensureLayersExist();
    this.redraw();
  }

  deleteTrial(index: number): void {
    if (this.trials.length <= 1) return;
    this.trials.splice(index, 1);
    this.activeTrialIndex = Math.max(0, index - 1);
    this.redraw();
  }

  // --- BEFORE / AFTER COMPARISON SLIDER ---
  onCanvasMouseDown(event: MouseEvent): void {
    if (this.viewMode === 'split') {
      const rect = this.canvasRef.nativeElement.getBoundingClientRect();
      const clickX = event.clientX - rect.left;
      const splitX = rect.width * this.splitPosition;

      if (Math.abs(clickX - splitX) <= 30) {
        this.isDraggingSlider = true;
      }
    }
  }

  onCanvasMouseMove(event: MouseEvent): void {
    if (this.isDraggingSlider && this.viewMode === 'split') {
      const rect = this.canvasRef.nativeElement.getBoundingClientRect();
      const clickX = event.clientX - rect.left;
      this.splitPosition = Math.max(0.05, Math.min(0.95, clickX / rect.width));
      this.redraw();
    }
  }

  @HostListener('window:mouseup')
  onCanvasMouseUp(): void {
    this.isDraggingSlider = false;
  }

  setComparisonMode(mode: 'split' | 'toggle' | 'side-by-side'): void {
    this.viewMode = mode;
    this.redraw();
  }

  // --- FAVOURITES ---
  toggleFavouriteColor(color: PaintColor): void {
    this.authService.toggleFavouriteColor({
      colorId: color._id,
      name: color.name,
      hex: color.hex,
      finish: color.finish
    }).subscribe();
  }

  isColorFavourite(colorHex: string): boolean {
    const user = this.authService.currentUser();
    return !!user?.favouriteColors?.some(c => c.hex === colorHex);
  }

  // --- REDRAW PIPELINE ---
  redraw(): void {
    if (!this.canvasRef || !this.roomImage) return;

    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d')!;

    const width = this.renderedCanvas.width;
    const height = this.renderedCanvas.height;
    canvas.width = width;
    canvas.height = height;

    // 1. Render painted room onto offscreen renderedCanvas
    const rctx = this.renderedCanvas.getContext('2d')!;

    this.canvasRenderService.renderFullRoom(
      rctx,
      this.roomImage,
      this.regions,
      this.currentTrial.layers,
      this.patternImages,
      width,
      height
    );

    // 2. Render to on-screen canvas based on comparison mode
    if (this.viewMode === 'split') {
      this.canvasRenderService.renderComparisonSlider(
        ctx,
        this.roomImage,
        this.renderedCanvas,
        this.splitPosition,
        width,
        height
      );
    } else if (this.viewMode === 'toggle') {
      ctx.clearRect(0, 0, width, height);
      if (this.showOriginalToggle) {
        ctx.drawImage(this.roomImage, 0, 0, width, height);
      } else {
        ctx.drawImage(this.renderedCanvas, 0, 0, width, height);
      }
    } else {
      // Full painted view
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(this.renderedCanvas, 0, 0, width, height);
    }
  }

  // --- SAVE & DOWNLOAD ACTIONS ---
  saveProject(): void {
    if (!this.authService.isAuthenticated()) {
      this.authService.handleSessionExpired(
        'Please log in to save your design project to your gallery.',
        '/studio/preview'
      );
      return;
    }

    this.isSaving = true;
    this.saveSuccessMessage = '';
    this.saveErrorMessage = '';

    const exportUrl = this.canvasRenderService.exportImage(this.renderedCanvas, 'image/jpeg', 0.9);

    const projectPayload: Partial<Project> = {
      title: this.project.title || 'My Room Paint Preview',
      roomType: this.project.roomType || 'living-room',
      originalImage: this.project.originalImage,
      thumbnailImage: exportUrl,
      wallSelection: { regions: this.regions },
      trials: this.trials,
      activeTrialId: this.currentTrial.id,
      finalExportUrl: exportUrl
    };

    if (this.project._id) {
      this.projectService.updateProject(this.project._id, projectPayload).subscribe({
        next: (res) => {
          this.isSaving = false;
          this.saveSuccessMessage = 'Project updated in your gallery!';
        },
        error: (err) => {
          this.isSaving = false;
          this.saveErrorMessage = err.error?.message || 'Failed to save project.';
        }
      });
    } else {
      this.projectService.createProject(projectPayload).subscribe({
        next: (res) => {
          this.isSaving = false;
          this.project._id = res.project._id;
          this.saveSuccessMessage = 'Design successfully saved to your gallery!';
        },
        error: (err) => {
          this.isSaving = false;
          this.saveErrorMessage = err.error?.message || 'Failed to save project.';
        }
      });
    }
  }

  downloadImage(format: 'png' | 'jpeg'): void {
    const mime = format === 'png' ? 'image/png' : 'image/jpeg';
    const dataUrl = this.canvasRenderService.exportImage(this.renderedCanvas, mime, 0.95);
    const filename = `smartwall-${this.currentTrial.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.${format}`;
    this.canvasRenderService.downloadImage(dataUrl, filename);
  }

  get filteredColors(): PaintColor[] {
    return this.colors.filter(c => {
      const matchFamily = this.selectedShadeFamily === 'All' || c.shadeFamily === this.selectedShadeFamily;
      const matchFinish = this.selectedFinishFilter === 'All' || c.finish === this.selectedFinishFilter;
      const matchSearch = !this.searchQuery ||
        c.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        c.code.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        c.hex.toLowerCase().includes(this.searchQuery.toLowerCase());
      return matchFamily && matchFinish && matchSearch;
    });
  }
}
