import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe, DatePipe, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RepairApiService } from '../../core/repair/repair-api.service';
import {
  REPAIR_STEPS,
  RepairTrackView,
  stepIndex,
} from '../../core/repair/repair.models';

@Component({
  selector: 'app-repair-track',
  imports: [FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './repair-track.html',
  styleUrl: './repair-track.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RepairTrackPage implements OnInit {
  private readonly api = inject(RepairApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly draft = signal('');
  protected readonly loading = signal(false);
  protected readonly scanning = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly ticket = signal<RepairTrackView | null>(null);
  protected readonly steps = REPAIR_STEPS;

  protected readonly activeStep = computed(() => {
    const t = this.ticket();
    return t ? stepIndex(t.status) : -1;
  });

  protected readonly isComplete = computed(() => {
    const s = this.ticket()?.status;
    return s === 'READY' || s === 'DELIVERED';
  });

  ngOnInit(): void {
    const n = this.route.snapshot.paramMap.get('ticketNumber');
    if (n) {
      this.draft.set(n);
      this.lookup(n);
    }
  }

  protected submit(): void {
    const n = this.draft().trim();
    if (!n) return;
    void this.router.navigate(['/track', n]);
    this.lookup(n);
  }

  protected async scanQr(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const Detector = (
      window as unknown as {
        BarcodeDetector?: new (opts: {
          formats: string[];
        }) => {
          detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue: string }>>;
        };
      }
    ).BarcodeDetector;
    if (!Detector) {
      this.error.set('الماسح غير مدعوم على هذا الجهاز — اكتب رقم التذكرة');
      return;
    }
    this.scanning.set(true);
    this.error.set(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      const video = document.createElement('video');
      video.srcObject = stream;
      await video.play();
      const detector = new Detector({ formats: ['qr_code'] });
      const deadline = Date.now() + 15000;
      let value = '';
      while (Date.now() < deadline && !value) {
        const codes = await detector.detect(video);
        if (codes[0]?.rawValue) value = codes[0].rawValue;
        await new Promise((r) => setTimeout(r, 250));
      }
      stream.getTracks().forEach((t) => t.stop());
      if (!value) {
        this.error.set('لم يتم العثور على رمز QR — حاول مجدداً أو اكتب الرقم');
        return;
      }
      const match = value.match(/RT-[\w-]+/i) || [value.trim()];
      this.draft.set(match[0]);
      this.submit();
    } catch {
      this.error.set('تعذر فتح الكاميرا');
    } finally {
      this.scanning.set(false);
    }
  }

  private lookup(ticketNumber: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.ticket.set(null);
    this.api.track(ticketNumber).subscribe({
      next: (res) => {
        this.ticket.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('لم نجد تذكرة بهذا الرقم');
      },
    });
  }
}
