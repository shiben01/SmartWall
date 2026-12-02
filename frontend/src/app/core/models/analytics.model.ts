export interface AdminAnalyticsKPIs {
  totalUsers: number;
  activeUsers: number;
  adminUsers: number;
  totalProjects: number;
  totalTrials: number;
  totalColors: number;
  totalPatterns: number;
  simulationsRun: number;
}

export interface RoomTypeStat {
  _id: string;
  count: number;
}

export interface ShadeFamilyStat {
  _id: string;
  count: number;
}

export interface ActivityTimelineItem {
  _id: string;
  actionsCount: number;
}

export interface RecentActivity {
  _id: string;
  action: string;
  userEmail: string;
  details: any;
  timestamp: string;
}

export interface AdminAnalyticsResponse {
  success: boolean;
  kpis: AdminAnalyticsKPIs;
  roomTypeDistribution: RoomTypeStat[];
  shadeFamilyStats: ShadeFamilyStat[];
  topColors: any[];
  activityTimeline: ActivityTimelineItem[];
  recentActivities: RecentActivity[];
}
