import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BrandingService } from '../../core/branding/branding.service';
import {
  CustomerShopProduct,
  ShopProductsApiService,
} from '../../core/shop-products/shop-products-api.service';

@Component({
  selector: 'app-shop-products',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './shop-products.html',
  styleUrl: './shop-products.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShopProductsPage implements OnInit {
  private readonly api = inject(ShopProductsApiService);
  protected readonly branding = inject(BrandingService);

  protected readonly items = signal<CustomerShopProduct[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  private loadedKey: string | null = null;

  protected readonly hasShop = computed(
    () => !!this.branding.shopKey() || !!this.branding.shopContext()?.shopId,
  );

  constructor() {
    effect(() => {
      const key =
        this.branding.shopKey() ||
        this.branding.shopContext()?.slug ||
        this.branding.shopContext()?.shopId ||
        null;
      if (key && key !== this.loadedKey) {
        this.load(key);
      }
    });
  }

  ngOnInit(): void {
    const key =
      this.branding.shopKey() ||
      this.branding.shopContext()?.slug ||
      this.branding.shopContext()?.shopId;
    if (key) this.load(key);
  }

  protected load(key?: string): void {
    const shopKey =
      key ||
      this.branding.shopKey() ||
      this.branding.shopContext()?.slug ||
      this.branding.shopContext()?.shopId;
    if (!shopKey) {
      this.items.set([]);
      return;
    }
    this.loadedKey = shopKey;
    this.loading.set(true);
    this.error.set(null);
    this.api.list(shopKey).subscribe({
      next: (res) => {
        this.items.set(res.items ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('تعذر تحميل المنتجات');
      },
    });
  }
}
