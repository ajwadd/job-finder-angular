import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Job } from '../../../core/models/job.model';
import { FavoriteOffer } from '../../../core/models/favorite.model';
import { Application } from '../../../core/models/application.model';
import { AuthService } from '../../../core/services/auth.service';
import { ApplicationService } from '../../../core/services/application.service';
import { TruncatePipe } from '../../../shared/pipes/truncate.pipe';
import * as FavoritesActions from '../../../store/favorites/favorites.actions';
import { selectIsFavorite, selectFavoriteByOfferId } from '../../../store/favorites/favorites.selectors';

@Component({
    selector: 'app-job-card',
    standalone: true,
    imports: [CommonModule, TruncatePipe],
    templateUrl: './job-card.component.html'
})
export class JobCardComponent {
    @Input() job!: Job;
    @Output() applicationAdded = new EventEmitter<Job>();

    isFavorite$!: Observable<boolean>;
    applied = false;

    get isLoggedIn(): boolean {
        return this.authService.isLoggedIn();
    }

    constructor(
        private store: Store,
        private authService: AuthService,
        private applicationService: ApplicationService
    ) { }

    ngOnInit(): void {
        this.isFavorite$ = this.store.select(selectIsFavorite(this.job.id));
    }

    toggleFavorite(): void {
        const user = this.authService.getCurrentUser();
        if (!user) return;

        this.store.select(selectFavoriteByOfferId(this.job.id)).subscribe(fav => {
            if (fav && fav.id !== undefined) {
                this.store.dispatch(FavoritesActions.removeFavorite({ favoriteId: fav.id! }));
            } else {
                const favorite: FavoriteOffer = {
                    userId: user.id,
                    offerId: this.job.id,
                    title: this.job.title,
                    company: this.job.company,
                    location: this.job.location,
                    url: this.job.url,
                    datePosted: this.job.datePosted
                };
                this.store.dispatch(FavoritesActions.addFavorite({ favorite }));
            }
        }).unsubscribe();
    }

    trackApplication(): void {
        const user = this.authService.getCurrentUser();
        if (!user || this.applied) return;

        const application: Application = {
            userId: user.id,
            offerId: this.job.id,
            apiSource: this.job.apiSource,
            title: this.job.title,
            company: this.job.company,
            location: this.job.location,
            url: this.job.url,
            status: 'en_attente',
            notes: '',
            dateAdded: new Date().toISOString()
        };

        this.applicationService.addApplication(application).subscribe({
            next: () => {
                this.applied = true;
                this.applicationAdded.emit(this.job);
            }
        });
    }

    formatDate(dateStr: string): string {
        const date = new Date(dateStr);
        return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    }
}

