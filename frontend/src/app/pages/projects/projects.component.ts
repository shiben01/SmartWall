import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProjectService } from '../../core/services/project.service';
import { CanvasRenderService } from '../../core/services/canvas-render.service';
import { Project } from '../../core/models/project.model';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss']
})
export class ProjectsComponent implements OnInit {
  private projectService = inject(ProjectService);
  private canvasRenderService = inject(CanvasRenderService);
  private router = inject(Router);

  projects: Project[] = [];
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.isLoading = true;
    this.projectService.getUserProjects().subscribe({
      next: (res) => {
        this.isLoading = false;
        this.projects = res.projects || [];
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Could not load saved projects.';
      }
    });
  }

  openProject(project: Project): void {
    this.projectService.activeProject.set(project);
    this.router.navigate(['/studio/preview']);
  }

  duplicateProject(project: Project): void {
    if (!project._id) return;
    this.projectService.duplicateProject(project._id).subscribe({
      next: () => {
        this.loadProjects();
      }
    });
  }

  deleteProject(project: Project): void {
    if (!project._id) return;
    if (confirm(`Are you sure you want to delete "${project.title}"?`)) {
      this.projectService.deleteProject(project._id).subscribe({
        next: () => {
          this.loadProjects();
        }
      });
    }
  }

  downloadProject(project: Project): void {
    const url = project.finalExportUrl || project.thumbnailImage || project.originalImage;
    if (url) {
      const filename = `smartwall-${project.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.jpg`;
      this.canvasRenderService.downloadImage(url, filename);
    }
  }
}
