import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { ProjectService } from '../../core/services/project.service';
import { FavouriteColor, FavouritePattern, User } from '../../core/models/user.model';

@Component({
  selector: 'app-favourites',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './favourites.component.html',
  styleUrls: ['./favourites.component.scss']
})
export class FavouritesComponent implements OnInit {
  authService = inject(AuthService);
  private projectService = inject(ProjectService);
  private router = inject(Router);

  activeTab: 'colors' | 'patterns' = 'colors';
  user: User | null = null;
  savedProjectCount: number = 0;

  ngOnInit(): void {
    this.authService.getProfile().subscribe({
      next: (res) => {
        this.user = res.user;
      }
    });

    this.projectService.getUserProjects().subscribe({
      next: (res) => {
        this.savedProjectCount = res.count || 0;
      }
    });
  }

  get favouriteColors(): FavouriteColor[] {
    return this.authService.currentUser()?.favouriteColors || [];
  }

  get favouritePatterns(): FavouritePattern[] {
    return this.authService.currentUser()?.favouritePatterns || [];
  }

  removeColor(color: FavouriteColor): void {
    this.authService.toggleFavouriteColor(color).subscribe();
  }

  removePattern(pattern: FavouritePattern): void {
    this.authService.toggleFavouritePattern(pattern).subscribe();
  }

  useColorInStudio(color: FavouriteColor): void {
    const draft = this.projectService.activeProject() || this.projectService.initDraft('/samples/sample-living-room.jpg', 'living-room');
    if (draft.trials && draft.trials[0]?.layers && draft.trials[0].layers[0]) {
      draft.trials[0].layers[0].customColor = {
        name: color.name,
        hex: color.hex,
        finish: (color.finish as any) || 'matte',
        opacity: 0.85,
        brightness: 1.0
      };
    }
    this.projectService.activeProject.set(draft);
    this.router.navigate(['/studio/preview']);
  }
}
