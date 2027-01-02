import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { FavoriteOffer } from '../../../core/models/favorite.model';
import { FavoriteCardComponent } from '../favorite-card/favorite-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import * as FavoritesActions from '../../../store/favorites/favorites.actions';
import { selectAllFavorites, selectFavoritesLoading } from '../../../store/favorites/favorites.selectors';

@Component({
    selector: 'app-favorites-page',
    standalone: true,
    imports: [CommonModule, FavoriteCardComponent, LoadingSpinnerComponent],
    templateUrl: './favorites-page.component.html'
})
export class FavoritesPageComponent implements OnInit {
    favorites$!: Observable<FavoriteOffer[]>;
    loading$!: Observable<boolean>;

    constructor(private store: Store, private authService: AuthService) { }

    ngOnInit(): void {
        this.favorites$ = this.store.select(selectAllFavorites);
        this.loading$ = this.store.select(selectFavoritesLoading);

        const user = this.authService.getCurrentUser();
        if (user) {
            this.store.dispatch(FavoritesActions.loadFavorites({ userId: user.id }));
        }
    }

    removeFavorite(favoriteId: number): void {
        this.store.dispatch(FavoritesActions.removeFavorite({ favoriteId }));
    }
}

