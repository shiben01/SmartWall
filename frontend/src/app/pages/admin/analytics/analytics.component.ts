import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../core/services/admin.service';
import { AdminAnalyticsResponse } from '../../../core/models/analytics.model';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './analytics.component.html',
  styleUrls: ['./analytics.component.scss']
})
export class AnalyticsComponent implements OnInit {
  private adminService = inject(AdminService);

  analyticsData: AdminAnalyticsResponse | null = null;
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadAnalytics();
  }

  loadAnalytics(): void {
    this.isLoading = true;
    this.adminService.getAnalytics().subscribe({
      next: (res) => {
        this.isLoading = false;
        this.analyticsData = res;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Failed to load analytics KPIs.';
      }
    });
  }

  getRoomPercent(count: number): number {
    if (!this.analyticsData?.roomTypeDistribution) return 0;
    const total = this.analyticsData.roomTypeDistribution.reduce((acc, cur) => acc + cur.count, 0) || 1;
    return Math.round((count / total) * 100);
  }

  getShadePercent(count: number): number {
    if (!this.analyticsData?.shadeFamilyStats) return 0;
    const total = this.analyticsData.shadeFamilyStats.reduce((acc, cur) => acc + cur.count, 0) || 1;
    return Math.round((count / total) * 100);
  }
}
