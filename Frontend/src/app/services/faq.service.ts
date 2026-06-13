import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface FAQ {
    id: number;
    questionAr: string;
    questionEn: string;
    answerAr: string;
    answerEn: string;
    displayOrder?: number;
    isActive?: boolean;
    createdAt?: string;
}

export interface CreateFAQDto {
    questionAr: string;
    questionEn: string;
    answerAr: string;
    answerEn: string;
    displayOrder?: number;
    isActive?: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class FaqService {
    private apiUrl = `${environment.apiUrl}/faqs`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<FAQ[]> {
        return this.http.get<FAQ[]>(this.apiUrl);
    }

    getById(id: number): Observable<FAQ> {
        return this.http.get<FAQ>(`${this.apiUrl}/${id}`);
    }

    create(faq: CreateFAQDto): Observable<FAQ> {
        return this.http.post<FAQ>(this.apiUrl, faq);
    }

    update(id: number, faq: CreateFAQDto): Observable<FAQ> {
        return this.http.put<FAQ>(`${this.apiUrl}/${id}`, faq);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
