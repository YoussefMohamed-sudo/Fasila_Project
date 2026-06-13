import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { filter } from 'rxjs/operators';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.scss']
})
export class AdminLayoutComponent implements OnInit {
  isSidebarVisible = false;
  currentSection = 'DASHBOARD';

  constructor(private router: Router) {}

  ngOnInit() {
    this.updateCurrentSection();
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.updateCurrentSection();
    });
  }

  updateCurrentSection() {
    const url = this.router.url;
    if (url.includes('/admin/products')) this.currentSection = 'PRODUCTS';
    else if (url.includes('/admin/articles')) this.currentSection = 'ARTICLES';
    else if (url.includes('/admin/events')) this.currentSection = 'EVENTS';
    else if (url.includes('/admin/categories')) this.currentSection = 'CATEGORIES';
    else if (url.includes('/admin/reviews')) this.currentSection = 'REVIEWS';
    else if (url.includes('/admin/orders')) this.currentSection = 'ORDERS';
    else if (url.includes('/admin/messages')) this.currentSection = 'MESSAGES';
    else if (url.includes('/admin/users')) this.currentSection = 'USERS';
    else if (url.includes('/admin/newsletter')) this.currentSection = 'NEWSLETTER';
    else if (url.includes('/admin/faqs')) this.currentSection = 'FAQS';
    else if (url.includes('/admin/gallery')) this.currentSection = 'GALLERY';
    else if (url.includes('/admin/team-members')) this.currentSection = 'TEAM_MEMBERS';
    else if (url.includes('/admin/partners')) this.currentSection = 'PARTNERS';
    else this.currentSection = 'DASHBOARD';
  }

  toggleSidebar() {
    this.isSidebarVisible = !this.isSidebarVisible;
  }

  closeSidebarOnMobile() {
    if (window.innerWidth <= 768) {
      this.isSidebarVisible = false;
    }
  }
}
