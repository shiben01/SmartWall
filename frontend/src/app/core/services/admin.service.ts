import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AdminAnalyticsResponse } from '../models/analytics.model';
import { User } from '../models/user.model';
import { Project } from '../models/project.model';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  constructor(private http: HttpClient) {}

  getAnalytics(): Observable<AdminAnalyticsResponse> {
    return this.http.get<AdminAnalyticsResponse>('/api/admin/analytics');
  }

  getUsers(search?: string, role?: string, status?: string): Observable<{ success: boolean; count: number; users: User[] }> {
    let url = '/api/admin/users?';
    if (search) url += `search=${encodeURIComponent(search)}&`;
    if (role && role !== 'All') url += `role=${role}&`;
    if (status && status !== 'All') url += `status=${status}&`;
    return this.http.get<{ success: boolean; count: number; users: User[] }>(url);
  }

  updateUserRole(userId: string, role: 'User' | 'Admin'): Observable<any> {
    return this.http.put(`/api/admin/users/${userId}/role`, { role });
  }

  toggleUserStatus(userId: string): Observable<any> {
    return this.http.put(`/api/admin/users/${userId}/status`, {});
  }

  getAllProjects(): Observable<{ success: boolean; count: number; projects: Project[] }> {
    return this.http.get<{ success: boolean; count: number; projects: Project[] }>('/api/admin/projects');
  }

  getSettings(): Observable<{ success: boolean; settings: any[] }> {
    return this.http.get<{ success: boolean; settings: any[] }>('/api/admin/settings');
  }

  updateSetting(key: string, value: any, description?: string): Observable<any> {
    return this.http.put(`/api/admin/settings/${key}`, { value, description });
  }

  getLogs(): Observable<{ success: boolean; count: number; logs: any[] }> {
    return this.http.get<{ success: boolean; count: number; logs: any[] }>('/api/admin/logs');
  }
}
