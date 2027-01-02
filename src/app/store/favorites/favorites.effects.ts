import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { HttpClient } from '@angular/common/http';
import { switchMap, map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import * as FavoritesActions from './favorites.actions';
import { FavoriteOffer } from '../../core/models/favorite.model';
import { environment } from '../../../environments/environment';

@Injectable()
export class FavoritesEffects {
    private apiUrl = `${environment.jsonServerUrl}/favoritesOffers`;

    loadFavorites$ = createEffect(() =>
        this.actions$.pipe(
            ofType(FavoritesActions.loadFavorites),
            switchMap(({ userId }) =>
                this.http.get<FavoriteOffer[]>(`${this.apiUrl}?userId=${userId}`).pipe(
                    map(favorites => FavoritesActions.loadFavoritesSuccess({ favorites })),
                    catchError(err => of(FavoritesActions.loadFavoritesFailure({ error: err.message })))
                )
            )
        )
    );

    addFavorite$ = createEffect(() =>
        this.actions$.pipe(
            ofType(FavoritesActions.addFavorite),
            switchMap(({ favorite }) =>
                this.http.post<FavoriteOffer>(this.apiUrl, favorite).pipe(
                    map(saved => FavoritesActions.addFavoriteSuccess({ favorite: saved })),
                    catchError(err => of(FavoritesActions.addFavoriteFailure({ error: err.message })))
                )
            )
        )
    );

    removeFavorite$ = createEffect(() =>
        this.actions$.pipe(
            ofType(FavoritesActions.removeFavorite),
            switchMap(({ favoriteId }) =>
                this.http.delete<void>(`${this.apiUrl}/${favoriteId}`).pipe(
                    map(() => FavoritesActions.removeFavoriteSuccess({ favoriteId })),
                    catchError(err => of(FavoritesActions.removeFavoriteFailure({ error: err.message })))
                )
            )
        )
    );

    constructor(private actions$: Actions, private http: HttpClient) { }
}
