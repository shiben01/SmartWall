import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Project, WallRegion, DesignTrial } from '../models/project.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  // Current active draft project in studio
  activeProject = signal<Project | null>(null);

  constructor(private http: HttpClient) {}

  createProject(projectData: Partial<Project>): Observable<{ success: boolean; project: Project }> {
    return this.http.post<{ success: boolean; project: Project }>('/api/projects', projectData);
  }

  getUserProjects(): Observable<{ success: boolean; count: number; projects: Project[] }> {
    return this.http.get<{ success: boolean; count: number; projects: Project[] }>('/api/projects');
  }

  getProjectById(id: string): Observable<{ success: boolean; project: Project }> {
    return this.http.get<{ success: boolean; project: Project }>(`/api/projects/${id}`);
  }

  updateProject(id: string, updates: Partial<Project>): Observable<{ success: boolean; project: Project }> {
    return this.http.put<{ success: boolean; project: Project }>(`/api/projects/${id}`, updates);
  }

  duplicateProject(id: string): Observable<{ success: boolean; project: Project }> {
    return this.http.post<{ success: boolean; project: Project }>(`/api/projects/${id}/duplicate`, {});
  }

  deleteProject(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`/api/projects/${id}`);
  }

  addOrUpdateTrial(projectId: string, trial: DesignTrial): Observable<any> {
    return this.http.post(`/api/projects/${projectId}/trials`, { trial });
  }

  initDraft(roomImage: string, roomType: any = 'living-room', regions: WallRegion[] = []): Project {
    const draft: Project = {
      title: 'My Wall Paint Preview',
      roomType: roomType,
      originalImage: roomImage,
      thumbnailImage: roomImage,
      imageDimensions: { width: 1280, height: 720 },
      wallSelection: {
        regions: regions
      },
      trials: [
        {
          id: 'trial-1',
          name: 'Trial 1 (Classic)',
          layers: []
        }
      ],
      activeTrialId: 'trial-1'
    };
    this.activeProject.set(draft);
    return draft;
  }
}
