import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Advertisement } from '../../models';

@Injectable({
    providedIn: 'root'
})
export class AdvertisementsService {
    private apiUrl = `${environment.apiUrl}/advertisements`;

    constructor(private http: HttpClient) {}

    getAll(): Observable<Advertisement[]> {
        return this.http.get<Advertisement[]>(this.apiUrl);
    }
}
