import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Gallery, PagedResult } from '../../models';

@Injectable({
    providedIn: 'root'
})
export class GalleryService {
    private apiUrl = `${environment.apiUrl}/gallery`;

    constructor(private http: HttpClient) { }

    getAll(page: number = 1, pageSize: number = 10): Observable<PagedResult<Gallery>> {
        const params = { page: page.toString(), pageSize: pageSize.toString() };
        return this.http.get<any>(this.apiUrl, { params }).pipe(
            map(res => {
                const items = res.items || res.Items || res.data || res.Data || [];
                return {
                    items: items,
                    totalCount: res.totalCount || res.TotalCount || items.length,
                    pageNumber: res.pageNumber || res.PageNumber || page,
                    pageSize: res.pageSize || res.PageSize || pageSize,
                    totalPages: res.totalPages || res.TotalPages || 1
                } as PagedResult<Gallery>;
            })
        );
    }

    getHomePageItems(): Observable<Gallery[]> {
        return this.http.get<any>(`${this.apiUrl}/homepage`).pipe(
            map(res => {
                if (!res) return [];
                if (res.data && Array.isArray(res.data)) return res.data;
                if (res.Data && Array.isArray(res.Data)) return res.Data;
                if (Array.isArray(res)) return res;
                return [];
            })
        );
    }

    getById(id: number): Observable<Gallery> {
        return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
            map(res => res.data || res.Data || res)
        );
    }

    create(item: any): Observable<Gallery> {
        return this.http.post<any>(this.apiUrl, item).pipe(
            map(res => res.data || res.Data || res)
        );
    }

    update(id: number, item: any): Observable<Gallery> {
        return this.http.put<any>(`${this.apiUrl}/${id}`, item).pipe(
            map(res => res.data || res.Data || res)
        );
    }

    delete(id: number): Observable<boolean> {
        return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
            map(res => res.success || res.Success || res === true)
        );
    }

    uploadImage(file: File): Observable<{ url: string }> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post<{ url: string }>(`${environment.apiUrl}/photos/upload`, formData);
    }
}
