export * from './paged-result.model';

export interface User {
    id: number;
    username: string;
    email: string;
    role: UserRole;
    isActive: boolean;
    createdAt: Date;
}

export enum UserRole {
    Admin = 1,
    Editor = 2,
    Viewer = 3
}

export enum CategoryType {
    Product = 0,
    Article = 1,
}

export interface LoginResponse {
    token: string;
    refreshToken: string;
    user: User;
    expiresAt: Date;
}

export interface Category {
    id: number;
    nameAr: string;
    nameEn: string;
    type: CategoryType;
    descriptionAr: string;
    descriptionEn: string;
    parentCategoryId?: number;
    parentCategoryName?: string;
    imageUrl: string;
    isActive: boolean;
    displayOrder: number;
    subCategories: Category[];
    createdAt: Date;
}

export interface Product {
    id: number;
    nameAr: string;
    nameEn: string;
    descriptionAr: string;
    descriptionEn: string;
    imageUrl: string;
    usageInstructionsAr: string;
    usageInstructionsEn: string;
    categoryId: number;
    categoryName: string;
    categoryNameAr?: string;
    categoryNameEn?: string;
    isActive: boolean;
    isFeatured: boolean;
    price: number;
    stockQuantity: number;
    createdAt: Date;
    productImages: ProductImage[];
    productSpecifications: ProductSpecification[];
    averageRating: number;
    reviewCount: number;
    reviews: Review[];
}

export interface CartItem {
    id: number;
    productId: number;
    productNameAr: string;
    productNameEn: string;
    price: number;
    imageUrl: string;
    quantity: number;
}

export interface Order {
    customerName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    notes?: string;
    orderItems: { productId: number; quantity: number }[];
}

export interface ProductSummary {
    id: number;
    nameAr: string;
    nameEn: string;
    slug: string;
    imageUrl: string;
    categoryId: number;
    categoryName: string;
    categoryNameAr?: string;
    categoryNameEn?: string;
    isActive: boolean;
    isFeatured: boolean;
    price: number;
    stockQuantity: number;
    createdAt: Date;
    averageRating: number;
    reviewCount: number;
}

export interface ProductImage {
    id: number;
    productId: number;
    imageUrl: string;
    isPrimary: boolean;
    displayOrder: number;
}

export interface ProductSpecification {
    id: number;
    productId: number;
    nameAr: string;
    nameEn: string;
    valueAr: string;
    valueEn: string;
    icon: string;
    displayOrder: number;
}




export interface FAQ {
    id: number;
    questionAr: string;
    questionEn: string;
    answerAr: string;
    answerEn: string;
    displayOrder: number;
    isActive: boolean;
    createdAt: Date;
}

export interface Review {
    id: number;
    customerName: string;
    email: string;
    content: string;
    rating: number;
    isApproved: boolean;
    isFeatured: boolean;
    productId?: number;
    productName?: string;
    createdAt: Date;
}

export interface CreateReviewDto {
    customerName: string;
    email: string;
    content: string;
    rating: number;
    productId: number;
}

export interface ContactMessage {
    id: number;
    name: string;
    email: string;
    phone: string;
    message: string;
    isRead: boolean;
    isReplied: boolean;
    createdAt: Date;
}

export interface Article {
    id: number;
    titleAr: string;
    titleEn: string;
    contentAr: string;
    contentEn: string;
    summaryAr?: string;
    summaryEn?: string;
    imageUrl?: string;
    publishedDate: Date;
    author: string;
    isActive: boolean;
    isFeatured?: boolean;
    categoryId?: number;
    categoryName?: string;
    categoryNameAr?: string;
    categoryNameEn?: string;
}

export interface ArticleSummary {
    id: number;
    titleAr: string;
    titleEn: string;
    slug: string;
    summaryAr?: string;
    summaryEn?: string;
    imageUrl?: string;
    publishedDate: Date;
    author: string;
    isActive: boolean;
    isFeatured?: boolean;
    categoryId?: number;
    categoryName?: string;
    categoryNameAr?: string;
    categoryNameEn?: string;
}

export interface Gallery {
    id: number;
    titleAr?: string;
    titleEn?: string;
    descriptionAr?: string;
    descriptionEn?: string;
    imageUrl: string;
    displayOrder: number;
    isActive: boolean;
    showOnHomePage: boolean;
    createdAt: Date;
}

export interface Partner {
    id: number;
    nameAr: string;
    nameEn: string;
    logoUrl: string;
    websiteUrl?: string;
    displayOrder: number;
    isActive: boolean;
    createdAt: Date;
}

export interface TeamMember {
    id: number;
    nameAr: string;
    nameEn: string;
    roleAr: string;
    roleEn: string;
    imageUrl?: string;
    displayOrder: number;
    isActive: boolean;
    createdAt: Date;
}

export interface NewsletterSubscriber {
    id: number;
    email: string;
    isActive: boolean;
    createdAt: Date;
}

// ─── Favorites ───────────────────────────────────────────────────────────────
export interface Favorite {
    id: number;
    userId: number;
    productId: number;
    productNameAr: string;
    productNameEn: string;
    productImageUrl: string;
    productPrice: number;
    createdAt: Date;
}

export interface ToggleFavoriteResult {
    isFavorite: boolean;
    message: string;
}

// ─── Advertisements ──────────────────────────────────────────────────────────
export interface Advertisement {
    id: number;
    titleAr: string;
    titleEn: string;
    subtitleAr?: string;
    subtitleEn?: string;
    imageUrl?: string;
    linkUrl?: string;
    isActive: boolean;
    displayOrder: number;
    createdAt: Date;
}

// ─── Server-Side Cart ────────────────────────────────────────────────────────
export interface CartApiItem {
    id: number;
    userId: number;
    productId: number;
    productNameAr: string;
    productNameEn: string;
    productImageUrl: string;
    productPrice: number;
    quantity: number;
    totalPrice: number;
    createdAt: Date;
}

export interface CartSummary {
    items: CartApiItem[];
    totalAmount: number;
    totalItems: number;
}

// ─── Orders ──────────────────────────────────────────────────────────────────
export interface OrderResponse {
    id: number;
    customerName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    notes?: string;
    totalAmount: number;
    status: string;
    createdAt: Date;
    orderItems: OrderItemResponse[];
}

export interface OrderItemResponse {
    id: number;
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

// ─── Profile & Addresses ─────────────────────────────────────────────────────
export interface UserProfile {
    id: number;
    username: string;
    email: string;
    fullName?: string;
    phone?: string;
    createdAt: Date;
}

export interface UpdateProfileDto {
    fullName?: string;
    phone?: string;
    username?: string;
}

export interface UserAddress {
    id: number;
    userId: number;
    label: string;
    address: string;
    city: string;
    isDefault: boolean;
    createdAt: Date;
}

export interface CreateAddressDto {
    label: string;
    address: string;
    city: string;
    isDefault: boolean;
}
