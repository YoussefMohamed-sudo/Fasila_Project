import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginResponse, User } from '../../models';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = `${environment.apiUrl}/auth`;
    private currentUserSubject = new BehaviorSubject<User | null>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor(private http: HttpClient) {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUserSubject.next(JSON.parse(savedUser));
        }
    }

    public get currentUserValue(): User | null {
        return this.currentUserSubject.value;
    }

    login(loginData: any): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/login`, loginData)
            .pipe(tap(response => {
                localStorage.setItem('token', response.token);
                localStorage.setItem('currentUser', JSON.stringify(response.user));
                this.currentUserSubject.next(response.user);
            }));
    }

    register(registerData: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/register`, registerData);
    }

    verifyOtp(otpData: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/verify-otp`, otpData);
    }

    forgotPassword(emailData: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/forgot-password`, emailData);
    }

    resetPassword(resetData: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/reset-password`, resetData);
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        this.currentUserSubject.next(null);
    }

    isLoggedIn(): boolean {
        return !!localStorage.getItem('token');
    }

    isAdmin(): boolean {
        return this.currentUserValue?.role === 1; // Admin role
    }
}
