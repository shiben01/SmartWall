import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SampleRoom {
  id: string;
  title: string;
  roomType: string;
  imageUrl: string;
  presetRegions: any[];
}

@Injectable({
  providedIn: 'root'
})
export class UploadService {
  constructor(private http: HttpClient) {}

  uploadRoomImage(file: File): Observable<{
    success: boolean;
    imageUrl: string;
    filename: string;
    size: number;
    mimetype: string;
  }> {
    const formData = new FormData();
    formData.append('image', file);
    return this.http.post<any>('/api/upload/room', formData);
  }

  uploadPatternImage(file: File): Observable<{
    success: boolean;
    imageUrl: string;
    filename: string;
  }> {
    const formData = new FormData();
    formData.append('pattern', file);
    return this.http.post<any>('/api/upload/pattern', formData);
  }

  getSampleRooms(): Observable<{ success: boolean; sampleRooms: SampleRoom[] }> {
    return this.http.get<{ success: boolean; sampleRooms: SampleRoom[] }>('/api/upload/sample-rooms');
  }

  validateImageFile(file: File, maxSizeMB: number = 10): { valid: boolean; error?: string } {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: 'Invalid file format. Please upload JPG or PNG images only.'
      };
    }

    const maxBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      return {
        valid: false,
        error: `File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Max allowed size is ${maxSizeMB}MB.`
      };
    }

    return { valid: true };
  }
}
