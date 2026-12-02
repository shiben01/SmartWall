import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProjectService } from '../../core/services/project.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  router = inject(Router);
  projectService = inject(ProjectService);

  // Featured shade highlights
  featuredShades = [
    { name: 'Oceanic Hale Navy', hex: '#1E3A5F', family: 'Blues', finish: 'Matte' },
    { name: 'Sage Heritage', hex: '#879782', family: 'Greens', finish: 'Matte' },
    { name: 'Terracotta Hearth', hex: '#E76F51', family: 'Warm Oranges', finish: 'Eggshell' },
    { name: 'Serene Greige', hex: '#D6CFC7', family: 'Neutrals', finish: 'Satin' },
    { name: 'Midnight Obsidian', hex: '#1C1E21', family: 'Charcoals', finish: 'High-Gloss' }
  ];

  // Quick launch with sample room
  trySample(roomType: 'living-room' | 'bedroom' | 'kitchen'): void {
    const images: Record<string, string> = {
      'living-room': '/samples/sample-living-room.jpg',
      'bedroom': '/samples/sample-bedroom.jpg',
      'kitchen': '/samples/sample-kitchen.jpg'
    };

    const presets: Record<string, any[]> = {
      'living-room': [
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
      ],
      'bedroom': [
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
      ],
      'kitchen': [
        {
          id: 'reg-kitchen-back',
          name: 'Feature Back Wall',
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
    };

    this.projectService.initDraft(images[roomType], roomType, presets[roomType]);
    this.router.navigate(['/studio/preview']);
  }
}
