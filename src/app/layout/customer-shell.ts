import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { BrandingService } from '../core/branding/branding.service';
import { ThemeService } from '../core/theme/theme.service';

@Component({
  selector: 'app-customer-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './customer-shell.html',
  styleUrl: './customer-shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerShell {
  protected readonly branding = inject(BrandingService);
  protected readonly theme = inject(ThemeService);
}
