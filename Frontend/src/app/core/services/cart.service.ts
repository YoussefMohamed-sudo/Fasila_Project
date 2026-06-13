import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { CartItem, CartApiItem, CartSummary, Product } from '../../models';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private cartItems = new BehaviorSubject<CartItem[]>([]);
    cartItems$ = this.cartItems.asObservable();

    private apiUrl = `${environment.apiUrl}/cart`;

    constructor(private http: HttpClient, private authService: AuthService) {
        this.authService.currentUser$.subscribe(user => {
            if (user) {
                this.loadApiCart(user.id);
            } else {
                const savedCart = localStorage.getItem('cart');
                if (savedCart) {
                    this.cartItems.next(JSON.parse(savedCart));
                } else {
                    this.cartItems.next([]);
                }
            }
        });
    }

    private loadApiCart(userId: number) {
        this.getApiCart(userId).subscribe({
            next: (summary) => {
                const mappedItems: CartItem[] = (summary.items || []).map(apiItem => ({
                    id: apiItem.id,
                    productId: apiItem.productId,
                    productNameAr: apiItem.productNameAr,
                    productNameEn: apiItem.productNameEn,
                    price: apiItem.productPrice,
                    imageUrl: apiItem.productImageUrl,
                    quantity: apiItem.quantity
                }));
                this.cartItems.next(mappedItems);
            },
            error: () => this.cartItems.next([])
        });
    }

    // ─── Local (guest) cart ─────────────────────────────────────────────────

    addToCart(product: Product, quantity: number = 1) {
        const user = this.authService.currentUserValue;
        if (user) {
            this.addToApiCart(user.id, product.id, quantity).subscribe(() => {
                this.loadApiCart(user.id);
            });
        } else {
            const currentItems = this.cartItems.value;
            const existingItem = currentItems.find(item => item.productId === product.id);

            if (existingItem) {
                existingItem.quantity += quantity;
                this.cartItems.next([...currentItems]);
            } else {
                const newItem: CartItem = {
                    id: (Date.now() + Math.random()),
                    productId: product.id,
                    productNameAr: product.nameAr,
                    productNameEn: product.nameEn,
                    price: product.price,
                    imageUrl: product.imageUrl,
                    quantity: quantity
                };
                this.cartItems.next([...currentItems, newItem]);
            }
            this.saveToStorage();
        }
    }

    removeFromCart(cartItemId: number) {
        const user = this.authService.currentUserValue;
        if (user) {
            this.removeApiItem(cartItemId).subscribe(() => this.loadApiCart(user.id));
        } else {
            const currentItems = this.cartItems.value.filter(item => item.id !== cartItemId);
            this.cartItems.next(currentItems);
            this.saveToStorage();
        }
    }

    updateQuantity(cartItemId: number, quantity: number) {
        const user = this.authService.currentUserValue;
        if (user) {
            const currentItem = this.cartItems.value.find(i => i.id === cartItemId);
            if (currentItem) {
                if (quantity > currentItem.quantity) {
                    this.incrementApiItem(cartItemId).subscribe(() => this.loadApiCart(user.id));
                } else if (quantity < currentItem.quantity && quantity > 0) {
                    this.decrementApiItem(cartItemId).subscribe(() => this.loadApiCart(user.id));
                } else if (quantity === 0) {
                    this.removeFromCart(cartItemId);
                }
            }
        } else {
            const currentItems = this.cartItems.value;
            const item = currentItems.find(i => i.id === cartItemId);
            if (item && quantity > 0) {
                item.quantity = quantity;
                this.cartItems.next([...currentItems]);
                this.saveToStorage();
            }
        }
    }

    clearCart() {
        const user = this.authService.currentUserValue;
        if (user) {
            this.clearApiCart(user.id).subscribe(() => this.loadApiCart(user.id));
        } else {
            this.cartItems.next([]);
            this.saveToStorage();
        }
    }

    get totalAmount(): number {
        return this.cartItems.value.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    get itemsCount(): number {
        return this.cartItems.value.reduce((count, item) => count + item.quantity, 0);
    }

    private saveToStorage() {
        localStorage.setItem('cart', JSON.stringify(this.cartItems.value));
    }

    // ─── API (logged-in) cart ────────────────────────────────────────────────

    /** Get server-side cart for a logged-in user */
    getApiCart(userId: number): Observable<CartSummary> {
        return this.http.get<CartSummary>(`${this.apiUrl}?userId=${userId}`);
    }

    /** Add item to server-side cart */
    addToApiCart(userId: number, productId: number, quantity: number = 1): Observable<CartApiItem> {
        return this.http.post<CartApiItem>(this.apiUrl, { userId, productId, quantity });
    }

    /** Increment cart item quantity by 1 */
    incrementApiItem(cartItemId: number): Observable<CartApiItem> {
        return this.http.put<CartApiItem>(`${this.apiUrl}/${cartItemId}/increment`, {});
    }

    /** Decrement cart item quantity by 1 (removes if reaches 0) */
    decrementApiItem(cartItemId: number): Observable<{ removed: boolean; item: CartApiItem | null }> {
        return this.http.put<{ removed: boolean; item: CartApiItem | null }>(
            `${this.apiUrl}/${cartItemId}/decrement`,
            {}
        );
    }

    /** Remove a specific item from server-side cart */
    removeApiItem(cartItemId: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${cartItemId}`);
    }

    /** Clear entire cart for a user */
    clearApiCart(userId: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/clear?userId=${userId}`);
    }
}
