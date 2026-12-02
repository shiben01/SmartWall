import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaintColor } from '../models/color.model';

@Injectable({
  providedIn: 'root'
})
export class ColorService {
  constructor(private http: HttpClient) {}

  getColors(filters: {
    category?: string;
    shadeFamily?: string;
    finish?: string;
    search?: string;
    trending?: boolean;
  } = {}): Observable<{ success: boolean; count: number; colors: PaintColor[] }> {
    let params = new HttpParams();
    if (filters.category) params = params.set('category', filters.category);
    if (filters.shadeFamily) params = params.set('shadeFamily', filters.shadeFamily);
    if (filters.finish) params = params.set('finish', filters.finish);
    if (filters.search) params = params.set('search', filters.search);
    if (filters.trending) params = params.set('trending', 'true');

    return this.http.get<{ success: boolean; count: number; colors: PaintColor[] }>('/api/colors', { params });
  }

  getColorById(id: string): Observable<{ success: boolean; color: PaintColor }> {
    return this.http.get<{ success: boolean; color: PaintColor }>(`/api/colors/${id}`);
  }

  createColor(color: Partial<PaintColor>): Observable<{ success: boolean; color: PaintColor }> {
    return this.http.post<{ success: boolean; color: PaintColor }>('/api/colors', color);
  }

  updateColor(id: string, updates: Partial<PaintColor>): Observable<{ success: boolean; color: PaintColor }> {
    return this.http.put<{ success: boolean; color: PaintColor }>(`/api/colors/${id}`, updates);
  }

  deleteColor(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`/api/colors/${id}`);
  }
}
