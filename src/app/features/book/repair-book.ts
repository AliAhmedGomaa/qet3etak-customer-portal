import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BrandingService } from '../../core/branding/branding.service';
import { RepairApiService } from '../../core/repair/repair-api.service';
import {
  BrandItem,
  PartnerShop,
  RepairIssue,
} from '../../core/repair/repair.models';

@Component({
  selector: 'app-repair-book',
  imports: [FormsModule, CurrencyPipe, RouterLink],
  templateUrl: './repair-book.html',
  styleUrl: './repair-book.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RepairBookPage implements OnInit {
  private readonly api = inject(RepairApiService);
  protected readonly branding = inject(BrandingService);

  protected readonly step = signal(1);
  protected readonly brands = signal<BrandItem[]>([]);
  protected readonly issues = signal<RepairIssue[]>([]);
  protected readonly shops = signal<PartnerShop[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly doneTicket = signal<string | null>(null);
  protected readonly lockedShop = signal(false);

  protected brandId = '';
  protected brandName = '';
  protected deviceModel = '';
  protected issueCode = '';
  protected estimateMin = 0;
  protected estimateMax = 0;
  protected preferredShopId = '';
  protected homePickup = false;
  protected customerName = '';
  protected customerPhone = '';
  protected city = '';
  protected address = '';

  constructor() {
    effect(() => {
      const shop = this.branding.shopContext();
      if (!shop?.shopId) return;
      this.preferredShopId = shop.shopId;
      this.lockedShop.set(true);
      this.shops.set([
        {
          id: shop.shopId,
          shopName: shop.displayName || shop.shopName || shop.appName || '',
          city: shop.city || '',
          address: shop.address,
          logoUrl: shop.logoUrl,
        },
      ]);
    });
  }

  ngOnInit(): void {
    this.api.brands().subscribe({
      next: (res) => this.brands.set(res.items ?? []),
    });
    this.api.issues().subscribe({
      next: (res) => this.issues.set(res.items ?? []),
    });
  }

  protected selectBrand(b: BrandItem): void {
    this.brandId = b.id;
    this.brandName = b.name;
  }

  protected nextFromDevice(): void {
    if (!this.deviceModel.trim()) {
      this.error.set('أدخل موديل الجهاز');
      return;
    }
    this.error.set(null);
    this.step.set(2);
  }

  protected selectIssue(issue: RepairIssue): void {
    this.issueCode = issue.code;
    this.api
      .estimate(issue.code, this.brandId || undefined, this.deviceModel)
      .subscribe({
        next: (est) => {
          this.estimateMin = est.estimatedMin;
          this.estimateMax = est.estimatedMax;
          if (!this.lockedShop()) {
            this.api.shops(this.city || undefined).subscribe({
              next: (res) => this.shops.set(res.items ?? []),
            });
          }
          this.step.set(3);
        },
        error: () => this.error.set('تعذر حساب التقدير'),
      });
  }

  protected loadShops(): void {
    if (this.lockedShop()) return;
    this.api.shops(this.city || undefined).subscribe({
      next: (res) => this.shops.set(res.items ?? []),
    });
  }

  protected goContact(): void {
    this.step.set(4);
  }

  protected submit(): void {
    if (!this.customerName.trim() || !this.customerPhone.trim()) {
      this.error.set('الاسم ورقم الهاتف مطلوبان');
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.api
      .book({
        brandId: this.brandId || undefined,
        brandName: this.brandName || undefined,
        deviceModel: this.deviceModel.trim(),
        issueCode: this.issueCode,
        preferredShopId: this.preferredShopId || undefined,
        homePickup: this.homePickup,
        customerName: this.customerName.trim(),
        customerPhone: this.customerPhone.trim(),
        city: this.city.trim() || undefined,
        address: this.address.trim() || undefined,
      })
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          this.doneTicket.set(res.ticketNumber);
          this.step.set(5);
        },
        error: () => {
          this.loading.set(false);
          this.error.set('تعذر إرسال طلب الحجز');
        },
      });
  }
}
