import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { JobService } from '../../../core/services/job.service';
import { AuthService } from '../../../core/services/auth.service';
import { Job } from '../../../core/models/job.model';
import { JobListComponent } from '../job-list/job-list.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import * as FavoritesActions from '../../../store/favorites/favorites.actions';

@Component({
  selector: 'app-job-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, JobListComponent, LoadingSpinnerComponent, PaginationComponent],
  templateUrl: './job-search.component.html'
})
export class JobSearchComponent implements OnInit {
  searchForm!: FormGroup;
  jobs: Job[] = [];
  loading = false;
  errorMsg = '';
  hasSearched = false;
  totalResults = 0;
  currentPage = 1;
  itemsPerPage = 10;
  lastKeyword = '';
  lastLocation = '';

  constructor(
    private fb: FormBuilder,
    private jobService: JobService,
    private authService: AuthService,
    private store: Store
  ) { }

  ngOnInit(): void {
    this.searchForm = this.fb.group({ keyword: [''], location: [''] });

    // Load favorites for current user if logged in
    const user = this.authService.getCurrentUser();
    if (user) {
      this.store.dispatch(FavoritesActions.loadFavorites({ userId: user.id }));
    }

    // Auto-load all jobs on page init (works for guests too)
    this.onSearch();
  }

  onSearch(page: number = 1): void {
    const { keyword, location } = this.searchForm.value;

    this.loading = true;
    this.errorMsg = '';
    this.currentPage = page;
    this.lastKeyword = keyword || '';
    this.lastLocation = location || '';

    this.jobService.searchJobs(keyword || '', location || '', page, this.itemsPerPage).subscribe({
      next: ({ jobs, total }) => {
        this.jobs = jobs;
        this.totalResults = total;
        this.loading = false;
        this.hasSearched = true;
        if (page > 1) window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: (err) => {
        this.loading = false;
        this.hasSearched = true;
        this.errorMsg = err.message || 'Erreur lors de la récupération des offres.';
      }
    });
  }

  onPageChange(page: number): void {
    this.onSearch(page);
  }
}

