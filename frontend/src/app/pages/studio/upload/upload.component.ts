import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UploadService, SampleRoom } from '../../../core/services/upload.service';
import { ProjectService } from '../../../core/services/project.service';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.scss']
})
export class UploadComponent implements OnInit {
  private uploadService = inject(UploadService);
  private projectService = inject(ProjectService);
  private router = inject(Router);

  isDragging = false;
  isUploading = false;
  errorMessage = '';

  selectedRoomType: 'living-room' | 'bedroom' | 'kitchen' | 'dining-room' | 'office' | 'other' = 'living-room';
  projectTitle: string = 'My Painted Room Preview';

  sampleRooms: SampleRoom[] = [];

  ngOnInit(): void {
    this.uploadService.getSampleRooms().subscribe({
      next: (res) => {
        if (res.success && res.sampleRooms) {
          this.sampleRooms = res.sampleRooms;
        }
      },
      error: () => {
        // Fallback default sample rooms
        this.sampleRooms = [
          {
            id: 'sample-living',
            title: 'Modern Minimalist Living Room',
            roomType: 'living-room',
            imageUrl: '/samples/sample-living-room.jpg',
            presetRegions: [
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
            ]
          },
          {
            id: 'sample-bedroom',
            title: 'Serene Master Bedroom',
            roomType: 'bedroom',
            imageUrl: '/samples/sample-bedroom.jpg',
            presetRegions: [
              {
                id: 'reg-bed-headboard',
                name: 'Headboard Wall',
                type: 'polygon',
                points: [
                  { x: 0.14, y: 0.11 },
                  { x: 0.86, y: 0.11 },
                  { x: 0.86, y: 0.82 },
                  { x: 0.14, y: 0.82 }
                ],
                color: '#879782'
              }
            ]
          },
          {
            id: 'sample-kitchen',
            title: 'Contemporary Open Kitchen & Dining',
            roomType: 'kitchen',
            imageUrl: '/samples/sample-kitchen.jpg',
            presetRegions: [
              {
                id: 'reg-kitchen-back',
                name: 'Dining Feature Wall',
                type: 'polygon',
                points: [
                  { x: 0.16, y: 0.10 },
                  { x: 0.84, y: 0.10 },
                  { x: 0.84, y: 0.80 },
                  { x: 0.16, y: 0.80 }
                ],
                color: '#E76F51'
              }
            ]
          }
        ];
      }
    });
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      this.handleFile(event.dataTransfer.files[0]);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0]);
    }
  }

  handleFile(file: File): void {
    this.errorMessage = '';

    // Validate type and size (JPG/PNG only, max 10MB)
    const validation = this.uploadService.validateImageFile(file, 10);
    if (!validation.valid) {
      this.errorMessage = validation.error || 'Invalid file.';
      return;
    }

    this.isUploading = true;

    // Direct client FileReader fallback ensures preview works instantly
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const dataUrl = e.target.result;

      // Try uploading to backend server
      this.uploadService.uploadRoomImage(file).subscribe({
        next: (res) => {
          this.isUploading = false;
          const imageUrl = res.imageUrl || dataUrl;
          this.proceedWithImage(imageUrl);
        },
        error: () => {
          // If network upload fails, seamlessly use client DataURL so user is never blocked!
          this.isUploading = false;
          this.proceedWithImage(dataUrl);
        }
      });
    };
    reader.readAsDataURL(file);
  }

  selectSample(sample: SampleRoom): void {
    const draft = this.projectService.initDraft(
      sample.imageUrl,
      sample.roomType as any,
      sample.presetRegions || []
    );
    draft.title = sample.title;
    this.router.navigate(['/studio/select']);
  }

  proceedWithImage(imageUrl: string): void {
    const draft = this.projectService.initDraft(
      imageUrl,
      this.selectedRoomType,
      []
    );
    draft.title = this.projectTitle || 'My Painted Room Preview';
    this.router.navigate(['/studio/select']);
  }
}
