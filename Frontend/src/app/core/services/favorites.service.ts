import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, map } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Favorite, ToggleFavoriteResult } from '../../models';

@Injectable({
    providedIn: 'root'
})
export class FavoritesService {
    private apiUrl = `${environment.apiUrl}/favorites`;
    private favoriteIds = new BehaviorSubject<Set<number>>(new Set());
    public favoriteIds$ = this.favoriteIds.asObservable();

    constructor(private http: HttpClient) {}

    getFavorites(userId: number): Observable<Favorite[]> {
        return this.http.get<Favorite[]>(`${this.apiUrl}?userId=${userId}`).pipe(
            tap(favs => {
                const ids = new Set(favs.map(f => f.productId));
                this.favoriteIds.next(ids);
            })
        );
    }

    toggleFavorite(userId: number, productId: number): Observable<ToggleFavoriteResult> {
        return this.http.post<ToggleFavoriteResult>(`${this.apiUrl}/toggle`, { userId, productId }).pipe(
            tap(result => {
                const current = new Set(this.favoriteIds.value);
                if (result.isFavorite) {
                    current.add(productId);
                } else {
                    current.delete(productId);
                }
                this.favoriteIds.next(current);
            })
        );
    }

    checkIsFavorite(userId: number, productId: number): Observable<boolean> {
        return this.http.get<boolean>(`${this.apiUrl}/check?userId=${userId}&productId=${productId}`);
    }

    isFavorite(productId: number): boolean {
        return this.favoriteIds.value.has(productId);
    }
}
