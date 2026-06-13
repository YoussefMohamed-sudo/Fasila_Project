import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Review, CreateReviewDto } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private apiUrl = `${environment.apiUrl}/reviews`;

  constructor(private http: HttpClient) { }

  /** Get approved reviews for a specific product */
  getReviewsByProduct(productId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.apiUrl}/product/${productId}`);
  }

  /** Submit a new review for approval */
  submitReview(dto: CreateReviewDto): Observable<Review> {
    return this.http.post<Review>(this.apiUrl, dto);
  }

  /** Get featured reviews for home page */
  getFeaturedReviews(): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.apiUrl}/featured`);
  }

  /** Admin: Get all reviews */
  getAll(): Observable<Review[]> {
    return this.http.get<Review[]>(this.apiUrl);
  }

  /** Admin: Approve a review */
  approve(id: number): Observable<Review> {
    return this.http.put<Review>(`${this.apiUrl}/${id}/approve`, {});
  }

  /** Admin: Toggle featured status */
  toggleFeatured(id: number): Observable<Review> {
    return this.http.put<Review>(`${this.apiUrl}/${id}/toggle-featured`, {});
  }

  /** Admin: Delete a review */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
