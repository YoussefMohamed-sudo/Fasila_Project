import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product, ProductSummary, PagedResult } from '../../models';

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private apiUrl = `${environment.apiUrl}/products`;

    constructor(private http: HttpClient) { }

    getAll(page: number = 1, pageSize: number = 10): Observable<PagedResult<ProductSummary>> {
        const params = { page: page.toString(), pageSize: pageSize.toString() };
        return this.http.get<any>(this.apiUrl, { params }).pipe(
            map(res => {
                const items = res.items || res.Items || [];
                return {
                    items: items,
                    totalCount: res.totalCount || res.TotalCount || items.length,
                    pageNumber: res.pageNumber || res.PageNumber || page,
                    pageSize: res.pageSize || res.PageSize || pageSize,
                    totalPages: res.totalPages || res.TotalPages || 1
                } as PagedResult<ProductSummary>;
            })
        );
    }

    getById(id: number): Observable<Product> {
        return this.http.get<Product>(`${this.apiUrl}/${id}`);
    }

    create(product: any): Observable<Product> {
        return this.http.post<Product>(this.apiUrl, product);
    }

    update(id: number, product: any): Observable<Product> {
        return this.http.put<Product>(`${this.apiUrl}/${id}`, product);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    uploadImage(file: File): Observable<{ url: string }> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post<{ url: string }>(`${environment.apiUrl}/photos/upload`, formData);
    }

    getTrending(): Observable<ProductSummary[]> {
        return this.http.get<ProductSummary[]>(`${this.apiUrl}/trending`);
    }

    getNewArrivals(): Observable<ProductSummary[]> {
        return this.http.get<ProductSummary[]>(`${this.apiUrl}/new-arrivals`);
    }

    getLatest(count: number = 5): Observable<ProductSummary[]> {
        return this.http.get<ProductSummary[]>(`${this.apiUrl}/latest`, { params: { count: count.toString() } });
    }
}
