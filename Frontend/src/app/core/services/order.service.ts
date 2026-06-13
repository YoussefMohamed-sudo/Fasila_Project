import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { OrderResponse } from '../../models';

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    private apiUrl = `${environment.apiUrl}/orders`;

    constructor(private http: HttpClient) {}

    /** Get all orders for a specific user */
    getOrders(userId: number): Observable<OrderResponse[]> {
        return this.http.get<OrderResponse[]>(`${this.apiUrl}?userId=${userId}`);
    }

    /** Get a single order by ID (track order) */
    getOrderById(id: number): Observable<OrderResponse> {
        return this.http.get<OrderResponse>(`${this.apiUrl}/${id}`);
    }

    /** Create a new order (checkout) */
    createOrder(dto: {
        customerName?: string;
        email?: string;
        phone?: string;
        address?: string;
        city?: string;
        notes?: string;
        userId?: number;
        addressId?: number;
        orderItems: { productId: number; quantity: number }[];
    }): Observable<OrderResponse> {
        return this.http.post<OrderResponse>(this.apiUrl, dto);
    }

    /** Initiate payment for an order */
    initiatePayment(orderId: number): Observable<{ paymentToken: string; iframeId: number }> {
        return this.http.post<{ paymentToken: string; iframeId: number }>(
            `${this.apiUrl}/${orderId}/initiate-payment`,
            {}
        );
    }
}
