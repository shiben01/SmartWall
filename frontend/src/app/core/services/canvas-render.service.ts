import { Injectable } from '@angular/core';
import { WallRegion, Point, BrushStroke, LayerAssignment } from '../models/project.model';

@Injectable({
  providedIn: 'root'
})
export class CanvasRenderService {
  constructor() {}

  /**
   * Loads an image from URL into an HTMLImageElement
   */
  loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = (e) => reject(new Error('Failed to load image: ' + url));
      img.src = url;
    });
  }

  /**
   * Safely maps a point (normalized 0-1 or legacy pixel) to canvas pixel coordinates
   */
  toPixelPoint(pt: Point, width: number, height: number): Point {
    if (!pt) return { x: 0, y: 0 };
    if (pt.x <= 1.05 && pt.y <= 1.05) {
      // Normalized [0, 1] coordinates
      return {
        x: Math.max(0, Math.min(width, pt.x * width)),
        y: Math.max(0, Math.min(height, pt.y * height))
      };
    }
    // Legacy pixel coordinates (normalize assuming 1000px base width)
    const normX = Math.min(1, pt.x / 1000);
    const normY = Math.min(1, pt.y / (1000 * (height / (width || 1))));
    return {
      x: Math.max(0, Math.min(width, normX * width)),
      y: Math.max(0, Math.min(height, normY * height))
    };
  }

  /**
   * Safely maps brush radius to pixel size
   */
  toPixelRadius(radius: number, width: number): number {
    if (radius <= 1.0) {
      return Math.max(2, radius * width);
    }
    // Legacy pixel radius in 1000px canvas
    return Math.max(2, (radius / 1000) * width);
  }

  /**
   * Draws the polygon selection path with handles for editing
   */
  drawPolygonWithHandles(
    ctx: CanvasRenderingContext2D,
    points: Point[],
    isClosed: boolean,
    selectedPointIndex: number = -1,
    strokeColor: string = '#4A90E2',
    fillColor: string = 'rgba(74, 144, 226, 0.28)',
    width: number = 1000,
    height: number = 562
  ): void {
    if (!points || points.length === 0) return;

    ctx.save();
    ctx.beginPath();
    const first = this.toPixelPoint(points[0], width, height);
    ctx.moveTo(first.x, first.y);

    for (let i = 1; i < points.length; i++) {
      const p = this.toPixelPoint(points[i], width, height);
      ctx.lineTo(p.x, p.y);
    }

    if (points.length > 2) {
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();
    }

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2.5;
    ctx.setLineDash(isClosed || points.length > 2 ? [] : [6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw vertex handles
    for (let i = 0; i < points.length; i++) {
      const p = this.toPixelPoint(points[i], width, height);
      const isSelected = i === selectedPointIndex;

      ctx.beginPath();
      ctx.arc(p.x, p.y, isSelected ? 8 : 6, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? '#FF5722' : '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = isSelected ? '#FFFFFF' : strokeColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Number badge
      ctx.fillStyle = isSelected ? '#FFFFFF' : '#333333';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((i + 1).toString(), p.x, p.y);
    }

    ctx.restore();
  }

  /**
   * Draws brush strokes onto canvas or mask
   */
  drawBrushStrokes(
    ctx: CanvasRenderingContext2D,
    strokes: BrushStroke[],
    width: number = 1000,
    height: number = 562,
    overrideColor?: string
  ): void {
    if (!strokes || strokes.length === 0) return;

    ctx.save();
    for (const stroke of strokes) {
      if (!stroke.points || stroke.points.length === 0) continue;

      ctx.save();
      if (stroke.mode === 'erase') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = overrideColor || 'rgba(74, 144, 226, 0.4)';
      }

      const pixelRadius = this.toPixelRadius(stroke.radius, width);
      ctx.lineWidth = pixelRadius * 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      const first = this.toPixelPoint(stroke.points[0], width, height);
      ctx.moveTo(first.x, first.y);

      for (let i = 1; i < stroke.points.length; i++) {
        const p = this.toPixelPoint(stroke.points[i], width, height);
        ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  /**
   * Generates a binary mask of a single wall region (white on transparent)
   */
  createRegionMask(
    width: number,
    height: number,
    region: WallRegion
  ): HTMLCanvasElement {
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = width;
    maskCanvas.height = height;
    const mctx = maskCanvas.getContext('2d')!;

    mctx.clearRect(0, 0, width, height);

    // 1. Draw polygon if exists
    if (region.points && region.points.length > 2) {
      mctx.beginPath();
      const first = this.toPixelPoint(region.points[0], width, height);
      mctx.moveTo(first.x, first.y);
      for (let i = 1; i < region.points.length; i++) {
        const p = this.toPixelPoint(region.points[i], width, height);
        mctx.lineTo(p.x, p.y);
      }
      mctx.closePath();
      mctx.fillStyle = '#FFFFFF';
      mctx.fill();
    }

    // 2. Draw brush strokes (paint / erase)
    if (region.strokes && region.strokes.length > 0) {
      for (const stroke of region.strokes) {
        if (!stroke.points || stroke.points.length === 0) continue;

        mctx.save();
        if (stroke.mode === 'erase') {
          mctx.globalCompositeOperation = 'destination-out';
          mctx.strokeStyle = 'rgba(0,0,0,1)';
        } else {
          mctx.globalCompositeOperation = 'source-over';
          mctx.strokeStyle = '#FFFFFF';
        }

        const pixelRadius = this.toPixelRadius(stroke.radius, width);
        mctx.lineWidth = pixelRadius * 2;
        mctx.lineCap = 'round';
        mctx.lineJoin = 'round';

        mctx.beginPath();
        const first = this.toPixelPoint(stroke.points[0], width, height);
        mctx.moveTo(first.x, first.y);
        for (let i = 1; i < stroke.points.length; i++) {
          const p = this.toPixelPoint(stroke.points[i], width, height);
          mctx.lineTo(p.x, p.y);
        }
        mctx.stroke();
        mctx.restore();
      }
    }

    return maskCanvas;
  }

  /**
   * Realistic Paint Composite Renderer
   * Blends paint or pattern onto the wall region while preserving realistic room lighting and texture!
   */
  renderRealisticWall(
    targetCtx: CanvasRenderingContext2D,
    originalImg: HTMLImageElement,
    region: WallRegion,
    layer: LayerAssignment,
    patternImg: HTMLImageElement | null = null,
    width: number,
    height: number
  ): void {
    const maskCanvas = this.createRegionMask(width, height, region);

    // Offscreen buffer for this wall layer
    const layerCanvas = document.createElement('canvas');
    layerCanvas.width = width;
    layerCanvas.height = height;
    const lctx = layerCanvas.getContext('2d')!;

    const customColor = layer.customColor || {
      hex: '#3F51B5',
      opacity: 0.85,
      brightness: 1.0,
      finish: 'matte'
    };

    const opacity = customColor.opacity !== undefined ? customColor.opacity : 0.85;
    const brightness = customColor.brightness !== undefined ? customColor.brightness : 1.0;
    const finish = customColor.finish || 'matte';
    const blendMode = layer.blendMode || 'multiply';

    // 1. Draw original room section onto layer buffer
    lctx.drawImage(originalImg, 0, 0, width, height);

    // 2. Adjust brightness/contrast if needed
    if (brightness !== 1.0) {
      lctx.save();
      lctx.globalCompositeOperation = brightness > 1.0 ? 'soft-light' : 'multiply';
      const bDiff = Math.abs(brightness - 1.0);
      lctx.fillStyle = brightness > 1.0
        ? `rgba(255, 255, 255, ${Math.min(bDiff * 0.8, 0.6)})`
        : `rgba(0, 0, 0, ${Math.min(bDiff * 0.8, 0.6)})`;
      lctx.fillRect(0, 0, width, height);
      lctx.restore();
    }

    // 3. Render paint color or wallpaper pattern
    if (patternImg && layer.patternId) {
      // Pattern Fill
      lctx.save();
      lctx.globalAlpha = opacity;
      lctx.globalCompositeOperation = blendMode as GlobalCompositeOperation;

      const patternScale = layer.patternSettings?.scale || 1.0;
      const pattern = lctx.createPattern(patternImg, 'repeat');
      if (pattern) {
        if ('setTransform' in pattern) {
          const matrix = new DOMMatrix();
          matrix.scaleSelf(patternScale, patternScale);
          (pattern as any).setTransform(matrix);
        }
        lctx.fillStyle = pattern;
        lctx.fillRect(0, 0, width, height);
      }
      lctx.restore();
    } else {
      // Solid Color Fill
      lctx.save();
      lctx.globalAlpha = opacity;
      lctx.globalCompositeOperation = blendMode as GlobalCompositeOperation;
      lctx.fillStyle = customColor.hex;
      lctx.fillRect(0, 0, width, height);
      lctx.restore();

      // Finish simulation
      if (finish === 'satin' || finish === 'semi-gloss' || finish === 'high-gloss') {
        // Specular highlight preservation
        lctx.save();
        lctx.globalCompositeOperation = 'overlay';
        const sheenOpacity = finish === 'high-gloss' ? 0.35 : (finish === 'semi-gloss' ? 0.22 : 0.12);
        lctx.globalAlpha = sheenOpacity;
        lctx.drawImage(originalImg, 0, 0, width, height);
        lctx.restore();
      }
    }

    // 4. Clip layer buffer using the wall mask
    lctx.save();
    lctx.globalCompositeOperation = 'destination-in';
    lctx.drawImage(maskCanvas, 0, 0);
    lctx.restore();

    // 5. Draw clipped painted wall over target context
    targetCtx.drawImage(layerCanvas, 0, 0);
  }

  /**
   * Renders the complete room with all active wall layers
   */
  renderFullRoom(
    targetCtx: CanvasRenderingContext2D,
    originalImg: HTMLImageElement,
    regions: WallRegion[],
    layers: LayerAssignment[],
    patternMap: Map<string, HTMLImageElement>,
    width: number,
    height: number
  ): void {
    targetCtx.clearRect(0, 0, width, height);
    // Draw original base image
    targetCtx.drawImage(originalImg, 0, 0, width, height);

    // Render each region with its assigned layer
    for (const region of regions) {
      const layer = layers.find(l => l.regionId === region.id);
      if (!layer) continue;

      const patternImg = layer.patternId ? (patternMap.get(layer.patternId) || null) : null;
      this.renderRealisticWall(
        targetCtx,
        originalImg,
        region,
        layer,
        patternImg,
        width,
        height
      );
    }
  }

  /**
   * Renders Before / After split comparison slider
   */
  renderComparisonSlider(
    targetCtx: CanvasRenderingContext2D,
    originalImg: HTMLImageElement,
    renderedCanvas: HTMLCanvasElement,
    splitPosition: number, // 0.0 to 1.0 (from left to right)
    width: number,
    height: number
  ): void {
    targetCtx.clearRect(0, 0, width, height);

    const splitX = Math.max(0, Math.min(width, width * splitPosition));

    // 1. Draw Painted version on right side
    targetCtx.drawImage(renderedCanvas, 0, 0, width, height);

    // 2. Draw Original version on left side with clipping
    targetCtx.save();
    targetCtx.beginPath();
    targetCtx.rect(0, 0, splitX, height);
    targetCtx.clip();
    targetCtx.drawImage(originalImg, 0, 0, width, height);
    targetCtx.restore();

    // 3. Draw Divider Line
    targetCtx.save();
    targetCtx.beginPath();
    targetCtx.moveTo(splitX, 0);
    targetCtx.lineTo(splitX, height);
    targetCtx.strokeStyle = '#FFFFFF';
    targetCtx.lineWidth = 3;
    targetCtx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    targetCtx.shadowBlur = 8;
    targetCtx.stroke();

    // Divider Handle Knob
    const knobY = height / 2;
    targetCtx.beginPath();
    targetCtx.arc(splitX, knobY, 20, 0, Math.PI * 2);
    targetCtx.fillStyle = '#FFFFFF';
    targetCtx.fill();
    targetCtx.strokeStyle = '#333333';
    targetCtx.lineWidth = 2;
    targetCtx.stroke();

    // Double arrow icon in handle
    targetCtx.fillStyle = '#333333';
    targetCtx.font = 'bold 14px sans-serif';
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';
    targetCtx.fillText('◀ ▶', splitX, knobY);

    // Labels: 'BEFORE' and 'AFTER'
    targetCtx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    targetCtx.fillRect(16, 16, 90, 32);
    targetCtx.fillRect(width - 106, 16, 90, 32);

    targetCtx.fillStyle = '#FFFFFF';
    targetCtx.font = 'bold 12px sans-serif';
    targetCtx.textAlign = 'center';
    targetCtx.fillText('ORIGINAL', 61, 35);
    targetCtx.fillText('PREVIEW', width - 61, 35);

    targetCtx.restore();
  }

  /**
   * Exports rendered canvas as high-resolution Data URL (PNG or JPG)
   */
  exportImage(
    renderedCanvas: HTMLCanvasElement,
    format: 'image/png' | 'image/jpeg' = 'image/png',
    quality: number = 0.95
  ): string {
    return renderedCanvas.toDataURL(format, quality);
  }

  /**
   * Helper to trigger instant file download in browser
   */
  downloadImage(dataUrl: string, filename: string): void {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
