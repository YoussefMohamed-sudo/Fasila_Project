import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { NewsletterSubscriber } from '../../models';

@Injectable({
    providedIn: 'root'
})
export class NewsletterService {
    private apiUrl = `${environment.apiUrl}/newslettersubscribers`;

    constructor(private http: HttpClient) { }

    subscribe(payload: any): Observable<NewsletterSubscriber> {
        return this.http.post<any>(this.apiUrl, payload).pipe(
            map(res => res.data || res.Data || res)
        );
    }

    getAll(): Observable<NewsletterSubscriber[]> {
        return this.http.get<any>(this.apiUrl).pipe(
            map(res => {
                if (!res) return [];
                if (res.data && Array.isArray(res.data)) return res.data;
                if (res.Data && Array.isArray(res.Data)) return res.Data;
                if (Array.isArray(res)) return res;
                return [];
            })
        );
    }

    delete(id: number): Observable<boolean> {
        return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
            map(res => res.success || res.Success || res === true)
        );
    }
}
