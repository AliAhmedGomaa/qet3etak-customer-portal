import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  DEFAULT_BRANDING,
  PlatformBranding,
} from './branding.models';

const PLATFORM_CACHE = 'qet3etak.branding';
const SHOP_KEY_CACHE = 'qet3etak.customer.shopKey';

export interface ShopCustomerBranding extends PlatformBranding {
  shopId: string;
  shopName?: string;
  city?: string;
  address?: string;
  slug?: string;
  enabled?: boolean;
  displayName?: string;
}

@Injectable({ providedIn: 'root' })
export class BrandingService {
  private readonly http = inject(HttpClient);

  readonly branding = signal<PlatformBranding>(
    this.readPlatformCache() ?? DEFAULT_BRANDING,
  );
  readonly shopContext = signal<ShopCustomerBranding | null>(null);
  readonly shopKey = signal<string | null>(this.readShopKey());

  init(): void {
    this.captureShopKeyFromUrl();
    this.apply(this.branding());

    const key = this.shopKey();
    if (key) {
      this.loadShopBranding(key);
      return;
    }

    this.loadPlatformBranding();
  }

  /** Persist shop key from `?shop=` and keep it for the session. */
  captureShopKeyFromUrl(): void {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const fromQuery = params.get('shop')?.trim();
      if (fromQuery) {
        this.shopKey.set(fromQuery);
        localStorage.setItem(SHOP_KEY_CACHE, fromQuery);
      }
    } catch {
      /* ignore */
    }
  }

  reapply(): void {
    this.apply(this.branding());
  }

  apply(data: PlatformBranding): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const dark = root.getAttribute('data-theme') === 'dark';
    root.style.setProperty('--accent', data.accentColor);
    root.style.setProperty('--accent-strong', data.accentStrongColor);
    root.style.setProperty(
      '--accent-soft',
      this.hexToRgba(data.accentColor, dark ? 0.16 : 0.12),
    );
    root.style.setProperty('--brand', dark ? '#e2e8f0' : data.brandColor);

    const titleBase = data.appName?.trim() || DEFAULT_BRANDING.appName;
    document.title = `${titleBase} · حجز وتتبع`;

    const icon = data.faviconUrl || data.logoUrl;
    if (icon) this.setFavicon(icon);
  }

  private loadPlatformBranding(): void {
    this.http
      .get<PlatformBranding>(`${environment.apiUrl}/branding`)
      .pipe(catchError(() => of(null)))
      .subscribe((data) => {
        if (!data) return;
        this.branding.set(data);
        this.writePlatformCache(data);
        this.apply(data);
      });
  }

  private loadShopBranding(key: string): void {
    this.http
      .get<ShopCustomerBranding>(
        `${environment.apiUrl}/c2b/shops/${encodeURIComponent(key)}/branding`,
      )
      .pipe(
        tap((data) => {
          this.shopContext.set(data);
          const mapped: PlatformBranding = {
            appName: data.displayName || data.appName || data.shopName || '',
            tagline: data.tagline || 'تتبع وإصلاح الأجهزة',
            accentColor: data.accentColor,
            accentStrongColor: data.accentStrongColor,
            brandColor: data.brandColor,
            logoUrl: data.logoUrl || '',
            faviconUrl: data.faviconUrl || data.logoUrl || '',
          };
          this.branding.set(mapped);
          this.apply(mapped);
        }),
        catchError(() => {
          this.shopContext.set(null);
          this.loadPlatformBranding();
          return of(null);
        }),
      )
      .subscribe();
  }

  private setFavicon(url: string): void {
    let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = url;
  }

  private hexToRgba(hex: string, alpha: number): string {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return `rgba(16, 184, 128, ${alpha})`;
    const n = parseInt(m[1], 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  private readPlatformCache(): PlatformBranding | null {
    try {
      const raw = localStorage.getItem(PLATFORM_CACHE);
      return raw ? (JSON.parse(raw) as PlatformBranding) : null;
    } catch {
      return null;
    }
  }

  private writePlatformCache(data: PlatformBranding): void {
    try {
      localStorage.setItem(PLATFORM_CACHE, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }

  private readShopKey(): string | null {
    try {
      return localStorage.getItem(SHOP_KEY_CACHE);
    } catch {
      return null;
    }
  }
}
