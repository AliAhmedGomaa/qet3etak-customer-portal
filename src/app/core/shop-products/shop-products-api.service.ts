import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CustomerShopProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  sortOrder?: number;
}

@Injectable({ providedIn: 'root' })
export class ShopProductsApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/c2b`;

  list(shopKey: string): Observable<{ items: CustomerShopProduct[] }> {
    const params = new HttpParams().set('limit', '100');
    return this.http.get<{ items: CustomerShopProduct[] }>(
      `${this.base}/shops/${encodeURIComponent(shopKey)}/products`,
      { params },
    );
  }
}
