import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WallPattern } from '../models/pattern.model';

@Injectable({
  providedIn: 'root'
})
export class PatternService {
  constructor(private http: HttpClient) {}

  getPatterns(category?: string): Observable<{ success: boolean; count: number; patterns: WallPattern[] }> {
    let params = new HttpParams();
    if (category && category !== 'All') {
      params = params.set('category', category);
    }
    return this.http.get<{ success: boolean; count: number; patterns: WallPattern[] }>('/api/patterns', { params });
  }

  getPatternById(id: string): Observable<{ success: boolean; pattern: WallPattern }> {
    return this.http.get<{ success: boolean; pattern: WallPattern }>(`/api/patterns/${id}`);
  }

  createPattern(pattern: Partial<WallPattern>): Observable<{ success: boolean; pattern: WallPattern }> {
    return this.http.post<{ success: boolean; pattern: WallPattern }>('/api/patterns', pattern);
  }

  updatePattern(id: string, updates: Partial<WallPattern>): Observable<{ success: boolean; pattern: WallPattern }> {
    return this.http.put<{ success: boolean; pattern: WallPattern }>(`/api/patterns/${id}`, updates);
  }

  deletePattern(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`/api/patterns/${id}`);
  }
}
