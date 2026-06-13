import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Review {
    id: number;
    customerName: string;
    content: string;
    rating: number;
    isApproved: boolean;
    createdAt: Date;
}

export interface CreateReviewDto {
    customerName: string;
    content: string;
    rating: number;
}

@Injectable({
    providedIn: 'root'
})
export class ReviewService {
    private apiUrl = `${environment.apiUrl}/reviews`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<Review[]> {
        return this.http.get<Review[]>(this.apiUrl);
    }

    getApproved(): Observable<Review[]> {
        return this.http.get<Review[]>(`${this.apiUrl}/approved`);
    }

    getById(id: number): Observable<Review> {
        return this.http.get<Review>(`${this.apiUrl}/${id}`);
    }

    create(review: CreateReviewDto): Observable<Review> {
        return this.http.post<Review>(this.apiUrl, review);
    }

    approve(id: number): Observable<Review> {
        return this.http.put<Review>(`${this.apiUrl}/${id}`, { isApproved: true });
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
