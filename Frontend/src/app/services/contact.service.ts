import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ContactMessage {
    id: number;
    name: string;
    email: string;
    phone: string;
    message: string;
    messageType: string;
    position?: string;
    cvUrl?: string;
    cvPublicId?: string;
    cvPageCount?: number;
    cvImages?: string[];
    isRead: boolean;
    isReplied: boolean;
    createdAt: Date;
}

export interface CreateContactMessageDto {
    name: string;
    email: string;
    phone: string;
    message: string;
    messageType: string;
    position?: string;
    cvUrl?: string;
    cvPublicId?: string;
}

@Injectable({
    providedIn: 'root'
})
export class ContactService {
    private apiUrl = `${environment.apiUrl}/contactmessages`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<ContactMessage[]> {
        return this.http.get<ContactMessage[]>(this.apiUrl);
    }

    getById(id: number): Observable<ContactMessage> {
        return this.http.get<ContactMessage>(`${this.apiUrl}/${id}`);
    }

    create(message: CreateContactMessageDto | FormData): Observable<ContactMessage> {
        return this.http.post<ContactMessage>(this.apiUrl, message);
    }

    updateStatus(id: number, status: { isRead?: boolean, isReplied?: boolean }): Observable<ContactMessage> {
        return this.http.put<ContactMessage>(`${this.apiUrl}/${id}`, status);
    }

    markAsRead(id: number): Observable<ContactMessage> {
        return this.updateStatus(id, { isRead: true });
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
