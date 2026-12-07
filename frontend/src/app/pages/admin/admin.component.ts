import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ColorService } from '../../core/services/color.service';
import { PatternService } from '../../core/services/pattern.service';
import { AdminService } from '../../core/services/admin.service';
import { UploadService } from '../../core/services/upload.service';
import { PaintColor } from '../../core/models/color.model';
import { WallPattern } from '../../core/models/pattern.model';
import { User } from '../../core/models/user.model';
import { Project } from '../../core/models/project.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent implements OnInit {
  private colorService = inject(ColorService);
  private patternService = inject(PatternService);
  private adminService = inject(AdminService);
  private uploadService = inject(UploadService);

  activeTab: 'colors' | 'patterns' | 'users' | 'designs' | 'settings' = 'colors';

  // Data lists
  colors: PaintColor[] = [];
  patterns: WallPattern[] = [];
  users: User[] = [];
  allProjects: Project[] = [];
  settings: any[] = [];

  // Notifications
  successMessage = '';
  errorMessage = '';

  // New Color Form Model
  newColor: Partial<PaintColor> = {
    name: '',
    code: '',
    hex: '#2563EB',
    finish: 'matte',
    category: 'Interior',
    shadeFamily: 'Blues',
    description: '',
    isTrending: false
  };

  // New Pattern Form Model
  newPattern: Partial<WallPattern> = {
    name: '',
    category: 'Wallpaper',
    imageUrl: '',
    repeat: 'repeat',
    defaultScale: 1.0,
    blendMode: 'multiply',
    description: ''
  };

  shadeFamilies = [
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

  patternCategories = [
    'Wallpaper',
    'Textured Plaster',
    'Brick & Stone',
    'Wood & Shiplap',
    'Geometric & Modern',
    'Floral & Nature',
    'Stripe'
  ];

  ngOnInit(): void {
    this.loadAllData();
  }

  loadAllData(): void {
    this.loadColors();
    this.loadPatterns();
    this.loadUsers();
    this.loadProjects();
    this.loadSettings();
  }

  loadColors(): void {
    this.colorService.getColors().subscribe({
      next: (res) => this.colors = res.colors || [],
      error: (err) => this.errorMessage = err.error?.message || 'Failed to load paint colors.'
    });
  }

  loadPatterns(): void {
    this.patternService.getPatterns().subscribe({
      next: (res) => this.patterns = res.patterns || [],
      error: (err) => this.errorMessage = err.error?.message || 'Failed to load wall patterns.'
    });
  }

  loadUsers(): void {
    this.adminService.getUsers().subscribe({
      next: (res) => this.users = res.users || [],
      error: (err) => this.errorMessage = err.error?.message || 'Failed to load users.'
    });
  }

  loadProjects(): void {
    this.adminService.getAllProjects().subscribe({
      next: (res) => this.allProjects = res.projects || [],
      error: (err) => this.errorMessage = err.error?.message || 'Failed to load projects.'
    });
  }

  loadSettings(): void {
    this.adminService.getSettings().subscribe({
      next: (res) => this.settings = res.settings || [],
      error: (err) => this.errorMessage = err.error?.message || 'Failed to load settings.'
    });
  }

  // --- COLOR MANAGEMENT ---
  addColor(): void {
    if (!this.newColor.name || !this.newColor.hex) {
      this.errorMessage = 'Color name and hex code are required.';
      return;
    }

    this.colorService.createColor(this.newColor).subscribe({
      next: () => {
        this.successMessage = `Paint shade "${this.newColor.name}" added to catalog!`;
        this.loadColors();
        this.newColor = {
          name: '',
          code: '',
          hex: '#2563EB',
          finish: 'matte',
          category: 'Interior',
          shadeFamily: 'Blues'
        };
      },
      error: (err) => this.errorMessage = err.error?.message || 'Failed to add color.'
    });
  }

  deleteColor(color: PaintColor): void {
    if (!color._id) return;
    if (confirm(`Delete shade "${color.name}" from catalog?`)) {
      this.colorService.deleteColor(color._id).subscribe({
        next: () => {
          this.successMessage = 'Color shade deleted.';
          this.loadColors();
        }
      });
    }
  }

  // --- PATTERN MANAGEMENT ---
  onPatternFileUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.uploadService.uploadPatternImage(input.files[0]).subscribe({
        next: (res) => {
          this.newPattern.imageUrl = res.imageUrl;
        }
      });
    }
  }

  addPattern(): void {
    if (!this.newPattern.name || !this.newPattern.imageUrl) {
      this.errorMessage = 'Pattern name and texture image URL are required.';
      return;
    }

    this.patternService.createPattern(this.newPattern).subscribe({
      next: () => {
        this.successMessage = `Pattern "${this.newPattern.name}" added!`;
        this.loadPatterns();
        this.newPattern = {
          name: '',
          category: 'Wallpaper',
          imageUrl: '',
          repeat: 'repeat',
          defaultScale: 1.0,
          blendMode: 'multiply'
        };
      },
      error: (err) => this.errorMessage = err.error?.message || 'Failed to add pattern.'
    });
  }

  deletePattern(pat: WallPattern): void {
    if (!pat._id) return;
    if (confirm(`Delete pattern "${pat.name}"?`)) {
      this.patternService.deletePattern(pat._id).subscribe({
        next: () => {
          this.successMessage = 'Pattern removed.';
          this.loadPatterns();
        }
      });
    }
  }

  // --- USER MANAGEMENT ---
  toggleUserRole(user: User): void {
    const newRole = user.role === 'Admin' ? 'User' : 'Admin';
    if (!user._id) return;
    this.adminService.updateUserRole(user._id, newRole).subscribe({
      next: () => {
        this.successMessage = `User ${user.name} role changed to ${newRole}.`;
        this.loadUsers();
      }
    });
  }

  toggleUserStatus(user: User): void {
    if (!user._id) return;
    this.adminService.toggleUserStatus(user._id).subscribe({
      next: () => {
        this.successMessage = `User status updated.`;
        this.loadUsers();
      },
      error: (err) => this.errorMessage = err.error?.message || 'Failed to update user status.'
    });
  }

  // --- SETTINGS MANAGEMENT ---
  saveSetting(setting: any): void {
    this.adminService.updateSetting(setting.key, setting.value, setting.description).subscribe({
      next: () => {
        this.successMessage = `Setting ${setting.key} updated!`;
      }
    });
  }
}
