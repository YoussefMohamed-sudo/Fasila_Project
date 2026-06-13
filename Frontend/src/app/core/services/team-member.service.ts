import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TeamMember } from '../../models';

@Injectable({
    providedIn: 'root'
})
export class TeamMemberService {
    private apiUrl = `${environment.apiUrl}/teammembers`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<TeamMember[]> {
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

    getActive(): Observable<TeamMember[]> {
        return this.http.get<any>(`${this.apiUrl}/active`).pipe(
            map(res => {
                if (!res) return [];
                if (res.data && Array.isArray(res.data)) return res.data;
                if (res.Data && Array.isArray(res.Data)) return res.Data;
                if (Array.isArray(res)) return res;
                return [];
            })
        );
    }

    getById(id: number): Observable<TeamMember> {
        return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
            map(res => res.data || res.Data || res)
        );
    }

    create(member: any): Observable<TeamMember> {
        return this.http.post<any>(this.apiUrl, member).pipe(
            map(res => res.data || res.Data || res)
        );
    }

    update(id: number, member: any): Observable<TeamMember> {
        return this.http.put<any>(`${this.apiUrl}/${id}`, member).pipe(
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
