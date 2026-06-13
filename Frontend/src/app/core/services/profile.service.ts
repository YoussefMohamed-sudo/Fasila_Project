import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserProfile, UpdateProfileDto, UserAddress, CreateAddressDto } from '../../models';

@Injectable({
    providedIn: 'root'
})
export class ProfileService {
    private apiUrl = `${environment.apiUrl}/profile`;

    constructor(private http: HttpClient) {}

    getProfile(userId: number): Observable<UserProfile> {
        return this.http.get<UserProfile>(`${this.apiUrl}/${userId}`);
    }

    updateProfile(userId: number, dto: UpdateProfileDto): Observable<UserProfile> {
        return this.http.put<UserProfile>(`${this.apiUrl}/${userId}`, dto);
    }

    getAddresses(userId: number): Observable<UserAddress[]> {
        return this.http.get<UserAddress[]>(`${this.apiUrl}/${userId}/addresses`);
    }

    addAddress(userId: number, dto: CreateAddressDto): Observable<UserAddress> {
        return this.http.post<UserAddress>(`${this.apiUrl}/${userId}/addresses`, dto);
    }

    deleteAddress(userId: number, addressId: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${userId}/addresses/${addressId}`);
    }
}
