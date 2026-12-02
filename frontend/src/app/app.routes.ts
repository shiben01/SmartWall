import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'studio/upload',
    loadComponent: () => import('./pages/studio/upload/upload.component').then(m => m.UploadComponent)
  },
  {
    path: 'studio/select',
    loadComponent: () => import('./pages/studio/select/select.component').then(m => m.SelectComponent)
  },
  {
    path: 'studio/preview',
    loadComponent: () => import('./pages/studio/preview/preview.component').then(m => m.PreviewComponent)
  },
  {
    path: 'projects',
    loadComponent: () => import('./pages/projects/projects.component').then(m => m.ProjectsComponent),
    canActivate: [authGuard]
  },
  {
    path: 'favourites',
    loadComponent: () => import('./pages/favourites/favourites.component').then(m => m.FavouritesComponent),
    canActivate: [authGuard]
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin.component').then(m => m.AdminComponent),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/analytics',
    loadComponent: () => import('./pages/admin/analytics/analytics.component').then(m => m.AnalyticsComponent),
    canActivate: [adminGuard]
  },
  {
    path: '**',
    redirectTo: 'home'
  }
];
