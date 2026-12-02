export interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: 'User' | 'Admin';
  status?: 'active' | 'disabled';
  privileges?: {
    canManageColors?: boolean;
    canManagePatterns?: boolean;
    canManageUsers?: boolean;
    canViewAnalytics?: boolean;
  };
  savedProjects?: any[];
  favouriteColors?: FavouriteColor[];
  favouritePatterns?: FavouritePattern[];
  createdAt?: string;
}

export interface FavouriteColor {
  colorId?: string;
  name: string;
  hex: string;
  finish?: string;
  addedAt?: string;
}

export interface FavouritePattern {
  patternId?: string;
  name: string;
  imageUrl: string;
  addedAt?: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
  message?: string;
}
