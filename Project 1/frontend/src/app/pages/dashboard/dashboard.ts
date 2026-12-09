import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService, CurrentUser } from '../../core/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="workspace">
      <aside class="sidebar">
        <a class="brand-link" routerLink="/dashboard/overview">
          <span class="brand-icon">K</span>
          <span><strong>Kopag</strong><small>Expired Stock Management</small></span>
        </a>
        <div class="nav-caption">MENU UTAMA</div>
        <nav class="main-nav">
          <a routerLink="/dashboard/overview" routerLinkActive="active"><span>▦</span> Dashboard</a>
          <a routerLink="/dashboard/products" routerLinkActive="active"><span>▤</span> Data Barang</a>
          <a routerLink="/dashboard/categories" routerLinkActive="active"><span>▧</span> Kategori</a>
          <a routerLink="/dashboard/stock" routerLinkActive="active"><span>⇅</span> Stock</a>
          <a routerLink="/dashboard/expired" routerLinkActive="active"><span>◷</span> Expired Monitor</a>
          <a routerLink="/dashboard/transactions" routerLinkActive="active"><span>≡</span> Transaksi</a>
        </nav>
        <div class="sidebar-bottom">
          <div class="profile">
            <div class="avatar">{{ initials() }}</div>
            <div class="profile-info"><strong>{{ user()?.fullName || user()?.email || 'Pengguna' }}</strong><small>{{ user()?.role || 'MEMBER' }}</small></div>
          </div>
          <button class="logout-button" (click)="logout()">↪ Keluar</button>
        </div>
      </aside>
      <main class="main-area">
        <header class="topbar"><div><span class="topbar-label">KOPAG / INVENTARIS</span><strong>Manajemen Stok Expired</strong></div><div class="topbar-right"><span class="live-dot"></span> Koneksi aplikasi</div></header>
        <div class="content-area"><router-outlet /></div>
      </main>
    </div>
  `,
})
export class Dashboard implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly user = signal<CurrentUser | null>(null);
  ngOnInit() {
    this.auth.getMe().subscribe({
      next: (response) => this.user.set(response.data),
      error: () => this.logout(),
    });
  }
  protected initials() {
    const name = this.user()?.fullName || this.user()?.email || 'K';
    return name.slice(0, 1).toUpperCase();
  }
  protected logout() {
    this.auth.logout();
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}
