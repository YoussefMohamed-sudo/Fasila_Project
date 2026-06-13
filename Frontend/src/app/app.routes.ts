import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { AdminLayoutComponent } from './admin/layout/admin-layout.component';

export const routes: Routes = [
  // Public Routes
  { path: '', loadComponent: () => import('./public/home/home.component').then(m => m.HomeComponent) },
  { path: 'products', loadComponent: () => import('./public/products/products.component').then(m => m.ProductsComponent) },
  { path: 'products/:id/:slug', loadComponent: () => import('./public/products/product-details.component').then(m => m.ProductDetailsComponent) },
  { path: 'cart', loadComponent: () => import('./public/cart/cart.component').then(m => m.CartComponent) },
  { path: 'checkout', loadComponent: () => import('./public/checkout/checkout.component').then(m => m.CheckoutComponent) },
  { path: 'payment-callback', loadComponent: () => import('./public/checkout/payment-callback.component').then(m => m.PaymentCallbackComponent) },
  { path: 'products/:id', redirectTo: 'products/:id/details' },
  { path: 'events/:id', redirectTo: 'events/:id/details' },
  { path: 'articles', loadComponent: () => import('./public/articles/articles.component').then(m => m.ArticlesComponent) },
  { path: 'articles/:id/:slug', loadComponent: () => import('./public/articles/article-details.component').then(m => m.ArticleDetailsComponent) },
  { path: 'articles/:id', redirectTo: 'articles/:id/details' },
  { path: 'terms-of-service', loadComponent: () => import('./public/legal/legal.component').then(m => m.LegalComponent) },
  { path: 'privacy-policy', loadComponent: () => import('./public/legal/legal.component').then(m => m.LegalComponent) },
  { path: 'login', loadComponent: () => import('./public/auth/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./public/auth/register.component').then(m => m.RegisterComponent) },
  { path: 'verify-otp', loadComponent: () => import('./public/auth/verify-otp.component').then(m => m.VerifyOtpComponent) },
  { path: 'forgot-password', loadComponent: () => import('./public/auth/forgot-password.component').then(m => m.ForgotPasswordComponent) },
  { path: 'reset-password', loadComponent: () => import('./public/auth/reset-password.component').then(m => m.ResetPasswordComponent) },
  { path: 'profile', loadComponent: () => import('./public/profile/profile.component').then(m => m.ProfileComponent) },
  { path: 'download-app', loadComponent: () => import('./public/download/download.component').then(m => m.DownloadComponent) },
  // Admin Routes
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    data: { roles: [1] },
    children: [
      {
        path: '',
        loadComponent: () => import('./admin/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'products',
        loadComponent: () => import('./admin/products/product-list.component').then(m => m.AdminProductListComponent)
      },
      {
        path: 'products/new',
        loadComponent: () => import('./admin/products/product-form.component').then(m => m.AdminProductFormComponent)
      },
      {
        path: 'products/edit/:id',
        loadComponent: () => import('./admin/products/product-form.component').then(m => m.AdminProductFormComponent)
      },
      {
        path: 'articles',
        loadComponent: () => import('./admin/articles/article-list.component').then(m => m.AdminArticleListComponent)
      },
      {
        path: 'articles/new',
        loadComponent: () => import('./admin/articles/article-form.component').then(m => m.AdminArticleFormComponent)
      },
      {
        path: 'articles/edit/:id',
        loadComponent: () => import('./admin/articles/article-form.component').then(m => m.AdminArticleFormComponent)
      },
      {
        path: 'categories',
        loadComponent: () => import('./admin/categories/category-list.component').then(m => m.AdminCategoryListComponent)
      },
      {
        path: 'categories/new',
        loadComponent: () => import('./admin/categories/category-form.component').then(m => m.AdminCategoryFormComponent)
      },
      {
        path: 'categories/edit/:id',
        loadComponent: () => import('./admin/categories/category-form.component').then(m => m.AdminCategoryFormComponent)
      },
      {
        path: 'faqs',
        loadComponent: () => import('./admin/faqs/faq-list.component').then(m => m.AdminFaqListComponent)
      },
      {
        path: 'faqs/new',
        loadComponent: () => import('./admin/faqs/faq-form.component').then(m => m.AdminFaqFormComponent)
      },
      {
        path: 'faqs/edit/:id',
        loadComponent: () => import('./admin/faqs/faq-form.component').then(m => m.AdminFaqFormComponent)
      },
      {
        path: 'messages',
        loadComponent: () => import('./admin/messages/message-list.component').then(m => m.AdminMessageListComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./admin/users/user-list.component').then(m => m.AdminUserListComponent)
      },
      {
        path: 'users/new',
        loadComponent: () => import('./admin/users/user-form.component').then(m => m.AdminUserFormComponent)
      },
      {
        path: 'users/edit/:id',
        loadComponent: () => import('./admin/users/user-form.component').then(m => m.AdminUserFormComponent)
      },
      {
        path: 'partners',
        loadComponent: () => import('./admin/partners/partner-list.component').then(m => m.AdminPartnerListComponent)
      },
      {
        path: 'partners/new',
        loadComponent: () => import('./admin/partners/partner-form.component').then(m => m.AdminPartnerFormComponent)
      },
      {
        path: 'partners/edit/:id',
        loadComponent: () => import('./admin/partners/partner-form.component').then(m => m.AdminPartnerFormComponent)
      },
      {
        path: 'team-members',
        loadComponent: () => import('./admin/team-members/team-member-list.component').then(m => m.AdminTeamMemberListComponent)
      },
      {
        path: 'team-members/new',
        loadComponent: () => import('./admin/team-members/team-member-form.component').then(m => m.AdminTeamMemberFormComponent)
      },
      {
        path: 'team-members/edit/:id',
        loadComponent: () => import('./admin/team-members/team-member-form.component').then(m => m.AdminTeamMemberFormComponent)
      },
      {
        path: 'newsletter',
        loadComponent: () => import('./admin/newsletter/newsletter-list.component').then(m => m.AdminNewsletterListComponent)
      },
      {
        path: 'orders',
        loadComponent: () => import('./admin/orders/order-list.component').then(m => m.OrderListComponent)
      },
      {
        path: 'orders/:id',
        loadComponent: () => import('./admin/orders/order-detail.component').then(m => m.OrderDetailComponent)
      },
      {
        path: 'reviews',
        loadComponent: () => import('./admin/reviews/review-list.component').then(m => m.AdminReviewListComponent)
      }
    ]
  },

  // Fallback
  { path: '**', redirectTo: '' }
];
