import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Article, ArticleSummary, PagedResult } from '../models';
import { environment } from '../../environments/environment';

export interface CreateArticleDto {
    titleAr: string;
    titleEn: string;
    contentAr: string;
    contentEn: string;
    summaryAr?: string;
    summaryEn?: string;
    imageUrl?: string;
    author: string;
    categoryId?: number;
    isActive: boolean;
    isFeatured: boolean;
}

export interface UpdateArticleDto extends CreateArticleDto {
    id: number;
}

@Injectable({
    providedIn: 'root'
})
export class ArticleService {
    private apiUrl = `${environment.apiUrl}/articles`;

    constructor(private http: HttpClient) { }

    getAll(categoryId?: number): Observable<ArticleSummary[]> {
        const url = categoryId ? `${this.apiUrl}?categoryId=${categoryId}` : this.apiUrl;
        return this.http.get<any>(url).pipe(
            map(res => {
                if (!res) return [];
                // Handle wrapped response (Response<T> from ASP.NET)
                const data = res.data || res.Data || res;
                if (Array.isArray(data)) return data;
                return [];
            })
        );
    }

    getAllPaged(page: number = 1, size: number = 10, categoryId?: number): Observable<PagedResult<ArticleSummary>> {
        let params = new HttpParams()
            .set('PageNumber', page.toString())
            .set('PageSize', size.toString());

        if (categoryId) params = params.set('categoryId', categoryId.toString());

        return this.http.get<any>(`${this.apiUrl}/paged`, { params }).pipe(
            map(res => {
                const data = res.data || res.Data || res;
                return {
                    items: data.items || data.Items || [],
                    totalCount: data.totalCount || data.TotalCount || 0,
                    pageNumber: data.pageNumber || data.PageNumber || page,
                    pageSize: data.pageSize || data.PageSize || size,
                    totalPages: data.totalPages || data.TotalPages || 1
                } as PagedResult<ArticleSummary>;
            })
        );
    }

    getById(id: number): Observable<Article> {
        return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
            map(res => res.data)
        );
    }

    create(article: CreateArticleDto): Observable<Article> {
        return this.http.post<any>(this.apiUrl, article).pipe(
            map(res => res.data)
        );
    }

    update(id: number, article: UpdateArticleDto): Observable<Article> {
        return this.http.put<any>(`${this.apiUrl}/${id}`, article).pipe(
            map(res => res.data)
        );
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
