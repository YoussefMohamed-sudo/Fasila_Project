import { Injectable, Inject, LOCALE_ID } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
    providedIn: 'root'
})
export class SeoService {
    get siteName(): string {
        return this.translate.instant('SEO.SITE_NAME');
    }
    get defaultDesc(): string {
        return this.translate.instant('SEO.DEFAULT_DESC');
    }
    get defaultKeywords(): string {
        return this.translate.instant('SEO.DEFAULT_KEYWORDS');
    }

    constructor(
        private titleService: Title,
        private metaService: Meta,
        private router: Router,
        private translate: TranslateService,
        @Inject(LOCALE_ID) private locale: string
    ) { }

    updateTags(config: {
        title?: string;
        description?: string;
        keywords?: string;
        image?: string;
        url?: string;
        type?: string;
    }) {
        const title = config.title ? `${config.title} | ${this.siteName}` : this.siteName;
        const description = config.description || this.defaultDesc;
        const keywords = config.keywords || this.defaultKeywords;

        let image = config.image || `${window.location.origin}/assets/logo/logo.png`;
        // Ensure image is absolute
        if (image && !image.startsWith('http')) {
            image = `${window.location.origin}${image.startsWith('/') ? '' : '/'}${image}`;
        }

        let url = config.url || `${window.location.origin}${this.router.url}`;
        // Ensure url is absolute
        if (url && !url.startsWith('http')) {
            url = `${window.location.origin}${url.startsWith('/') ? '' : '/'}${url}`;
        }

        const type = config.type || 'website';
        const locale = this.translate.currentLang === 'ar' ? 'ar_EG' : 'en_US';

        // Set Title
        this.titleService.setTitle(title);

        // Set Meta Tags
        this.metaService.updateTag({ name: 'description', content: description });
        this.metaService.updateTag({ name: 'keywords', content: keywords });

        // Open Graph / Facebook
        this.metaService.updateTag({ property: 'og:title', content: title });
        this.metaService.updateTag({ property: 'og:description', content: description });
        this.metaService.updateTag({ property: 'og:image', content: image });
        this.metaService.updateTag({ property: 'og:url', content: url });
        this.metaService.updateTag({ property: 'og:type', content: type });
        this.metaService.updateTag({ property: 'og:locale', content: locale });
        this.metaService.updateTag({ property: 'og:site_name', content: this.siteName });

        // Twitter
        this.metaService.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
        this.metaService.updateTag({ name: 'twitter:title', content: title });
        this.metaService.updateTag({ name: 'twitter:description', content: description });
        this.metaService.updateTag({ name: 'twitter:image', content: image });
    }

    resetTags() {
        this.updateTags({});
    }

    slugify(text: string): string {
        if (!text) return '';

        let slug = text.toLowerCase().trim();

        slug = slug
            .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-');

        return slug || 'details';
    }
}
