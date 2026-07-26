import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  BrandItem,
  PartnerShop,
  RepairIssue,
  RepairTrackView,
} from './repair.models';

@Injectable({ providedIn: 'root' })
export class RepairApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/c2b`;

  track(ticketNumber: string): Observable<RepairTrackView> {
    return this.http.get<RepairTrackView>(
      `${this.base}/track/${encodeURIComponent(ticketNumber.trim())}`,
    );
  }

  issues(): Observable<{ items: RepairIssue[] }> {
    return this.http.get<{ items: RepairIssue[] }>(`${this.base}/issues`);
  }

  brands(): Observable<{ items: BrandItem[] }> {
    return this.http.get<{ items: BrandItem[] }>(`${this.base}/brands`, {
      params: new HttpParams().set('limit', '100'),
    });
  }

  estimate(issueCode: string, brandId?: string, deviceModel?: string) {
    let params = new HttpParams().set('issueCode', issueCode);
    if (brandId) params = params.set('brandId', brandId);
    if (deviceModel) params = params.set('deviceModel', deviceModel);
    return this.http.get<{
      issueCode: string;
      labelAr: string;
      estimatedMin: number;
      estimatedMax: number;
    }>(`${this.base}/estimate`, { params });
  }

  shops(city?: string): Observable<{ items: PartnerShop[] }> {
    let params = new HttpParams().set('limit', '30');
    if (city?.trim()) params = params.set('city', city.trim());
    return this.http.get<{ items: PartnerShop[] }>(`${this.base}/shops`, {
      params,
    });
  }

  book(body: {
    brandId?: string;
    brandName?: string;
    deviceModel: string;
    issueCode: string;
    issueDescription?: string;
    preferredShopId?: string;
    homePickup?: boolean;
    customerName: string;
    customerPhone: string;
    city?: string;
    address?: string;
  }): Observable<{
    ticketNumber: string | null;
    booking: Record<string, unknown>;
    ticket: Record<string, unknown> | null;
  }> {
    return this.http.post<{
      ticketNumber: string | null;
      booking: Record<string, unknown>;
      ticket: Record<string, unknown> | null;
    }>(`${this.base}/bookings`, body);
  }
}
