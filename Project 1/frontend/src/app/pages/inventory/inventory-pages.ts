import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryApi, Product, Category, StockTransaction } from '../../core/inventory-api.service';

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page-heading">
      <div><p class="eyebrow">RINGKASAN INVENTARIS</p><h1>Dashboard</h1><p class="muted">Pantau kondisi stok dan tanggal kedaluwarsa barang.</p></div>
      <button class="btn btn-outline" (click)="load()">Muat ulang</button>
    </section>
    @if (error()) { <div class="notice notice-error">{{ error() }}</div> }
    @if (loading()) { <div class="empty">Mengambil data dari database...</div> }
    @else {
      <div class="stats-grid">
        <article class="stat-card"><span>Total Produk</span><strong>{{ products().length }}</strong><small>Produk terdaftar</small></article>
        <article class="stat-card"><span>Total Stok</span><strong>{{ totalStock() }}</strong><small>Unit barang</small></article>
        <article class="stat-card stat-warning"><span>Mendekati Expired</span><strong>{{ nearExpired() }}</strong><small>Perlu dipantau</small></article>
        <article class="stat-card stat-danger"><span>Sudah Expired</span><strong>{{ expired() }}</strong><small>Perlu ditindaklanjuti</small></article>
      </div>
      <section class="panel">
        <div class="panel-heading"><div><h2>Barang dengan tanggal terdekat</h2><p class="muted">Urutan berdasarkan tanggal kedaluwarsa.</p></div><span class="count">{{ products().length }} produk</span></div>
        @if (products().length) {
          <div class="table-wrap"><table><thead><tr><th>Nama Barang</th><th>Kategori</th><th>Stok</th><th>Kedaluwarsa</th><th>Status</th></tr></thead>
          <tbody>@for (p of products().slice(0, 8); track p.id) { <tr><td class="primary-cell">{{ p.name }}</td><td>{{ p.category_name || 'Tanpa kategori' }}</td><td>{{ p.stock }} {{ p.unit }}</td><td>{{ p.expired_date | date:'dd MMM yyyy' }}</td><td><span class="status" [class.status-danger]="p.status === 'EXPIRED'" [class.status-warning]="p.status === 'MENDEKATI_EXPIRED'">{{ label(p.status) }}</span></td></tr> }</tbody></table></div>
        } @else { <div class="empty">Belum ada data produk. Tambahkan barang melalui menu Data Barang.</div> }
      </section>
    }
  `,
})
export class DashboardHome implements OnInit {
  private readonly api = inject(InventoryApi);
  protected readonly products = signal<Product[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly totalStock = signal(0);
  protected readonly nearExpired = signal(0);
  protected readonly expired = signal(0);
  ngOnInit() { this.load(); }
  protected load() {
    this.loading.set(true); this.error.set('');
    this.api.products().subscribe({
      next: (r) => {
        const rows = r.data || [];
        this.products.set(rows);
        this.totalStock.set(rows.reduce((sum, p) => sum + Number(p.stock || 0), 0));
        this.nearExpired.set(rows.filter((p) => p.status === 'MENDEKATI_EXPIRED').length);
        this.expired.set(rows.filter((p) => p.status === 'EXPIRED').length);
        this.loading.set(false);
      },
      error: (e) => { this.error.set(e.error?.message || 'Gagal mengambil data dashboard.'); this.loading.set(false); },
    });
  }
  protected label(status: string) {
    return status === 'EXPIRED' ? 'Expired' : status === 'MENDEKATI_EXPIRED' ? 'Mendekati' : 'Layak jual';
  }
}

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-heading"><div><p class="eyebrow">INVENTARIS</p><h1>Data Barang</h1><p class="muted">Kelola informasi barang dan tanggal kedaluwarsa.</p></div><button class="btn btn-primary" (click)="showForm.set(!showForm())">+ Tambah Barang</button></section>
    @if (message()) { <div class="notice" [class.notice-error]="isError()">{{ message() }}</div> }
    @if (showForm()) {
      <section class="panel form-panel"><div class="panel-heading"><h2>{{ editingId() ? 'Ubah Barang' : 'Tambah Barang' }}</h2><button class="btn btn-outline btn-small" (click)="resetForm()">Tutup</button></div>
        <form class="form-grid" (ngSubmit)="save()">
          <label>Nama barang<input name="name" [(ngModel)]="form.name" required maxlength="180"></label>
          <label>Kategori<select name="category" [(ngModel)]="form.category_id"><option [ngValue]="null">Tanpa kategori</option>@for (c of categories(); track c.id) { <option [ngValue]="c.id">{{ c.name }}</option> }</select></label>
          <label>Stok awal<input type="number" min="0" name="stock" [(ngModel)]="form.stock" required></label>
          <label>Satuan<input name="unit" [(ngModel)]="form.unit" required placeholder="pcs, box, kg"></label>
          <label>Tanggal produksi<input type="date" name="production_date" [(ngModel)]="form.production_date" required></label>
          <label>Tanggal kedaluwarsa<input type="date" name="expired_date" [(ngModel)]="form.expired_date" required></label>
          <label class="wide">Deskripsi<textarea name="description" [(ngModel)]="form.description" rows="2"></textarea></label>
          <div class="form-actions"><button class="btn btn-primary" type="submit" [disabled]="saving()">{{ saving() ? 'Menyimpan...' : 'Simpan Barang' }}</button><button class="btn btn-outline" type="button" (click)="resetForm()">Batal</button></div>
        </form>
      </section>
    }
    <section class="panel">
      <div class="filters"><input class="search-input" placeholder="Cari nama barang..." [(ngModel)]="search" (ngModelChange)="load()"><select [(ngModel)]="statusFilter" (ngModelChange)="load()"><option value="">Semua status</option><option value="LAYAK_JUAL">Layak jual</option><option value="MENDEKATI_EXPIRED">Mendekati expired</option><option value="EXPIRED">Expired</option></select><select [(ngModel)]="categoryFilter" (ngModelChange)="load()"><option value="">Semua kategori</option>@for (c of categories(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }</select></div>
      @if (loading()) { <div class="empty">Memuat data barang...</div> }
      @else if (!products().length) { <div class="empty">Data barang belum tersedia.</div> }
      @else { <div class="table-wrap"><table><thead><tr><th>Nama Barang</th><th>Kategori</th><th>Stok</th><th>Produksi</th><th>Kedaluwarsa</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
        @for (p of products(); track p.id) { <tr><td class="primary-cell">{{ p.name }}</td><td>{{ p.category_name || '—' }}</td><td>{{ p.stock }} {{ p.unit }}</td><td>{{ p.production_date | date:'dd/MM/yyyy' }}</td><td>{{ p.expired_date | date:'dd/MM/yyyy' }}</td><td><span class="status" [class.status-danger]="p.status === 'EXPIRED'" [class.status-warning]="p.status === 'MENDEKATI_EXPIRED'">{{ label(p.status) }}</span></td><td><div class="action-row"><button class="btn btn-outline btn-small" (click)="edit(p)">Edit</button><button class="btn btn-danger btn-small" (click)="remove(p)">Hapus</button></div></td></tr> }
      </tbody></table></div> }
    </section>
  `,
})
export class ProductsPage implements OnInit {
  private readonly api = inject(InventoryApi);
  protected readonly products = signal<Product[]>([]);
  protected readonly categories = signal<Category[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly showForm = signal(false);
  protected readonly editingId = signal<number | null>(null);
  protected readonly message = signal('');
  protected readonly isError = signal(false);
  protected search = '';
  protected statusFilter = '';
  protected categoryFilter = '';
  protected form: any = this.blank();
  ngOnInit() { this.api.categories().subscribe({ next: r => this.categories.set(r.data || []) }); this.load(); }
  private blank() { return { name: '', category_id: null as number | null, description: '', stock: 0, unit: 'pcs', production_date: '', expired_date: '' }; }
  protected load() {
    this.loading.set(true);
    this.api.products({ search: this.search, status: this.statusFilter, category_id: this.categoryFilter ? Number(this.categoryFilter) : undefined }).subscribe({
      next: r => { this.products.set(r.data || []); this.loading.set(false); },
      error: e => { this.message.set(e.error?.message || 'Gagal mengambil barang.'); this.isError.set(true); this.loading.set(false); },
    });
  }
  protected save() {
    if (!this.form.name.trim() || !this.form.production_date || !this.form.expired_date || new Date(this.form.expired_date) <= new Date(this.form.production_date)) {
      this.message.set('Lengkapi data dan pastikan tanggal kedaluwarsa setelah tanggal produksi.'); this.isError.set(true); return;
    }
    this.saving.set(true); this.message.set('');
    const request = this.editingId() ? this.api.updateProduct(this.editingId()!, this.form) : this.api.createProduct(this.form);
    request.subscribe({
      next: () => { this.saving.set(false); this.message.set('Data barang berhasil disimpan.'); this.isError.set(false); this.resetForm(); this.load(); },
      error: e => { this.saving.set(false); this.message.set(e.error?.message || 'Gagal menyimpan barang.'); this.isError.set(true); },
    });
  }
  protected edit(p: Product) { this.editingId.set(p.id); this.form = { name: p.name, category_id: p.category_id, description: p.description || '', stock: p.stock, unit: p.unit, production_date: p.production_date?.slice(0,10), expired_date: p.expired_date?.slice(0,10) }; this.showForm.set(true); }
  protected remove(p: Product) { if (!confirm(`Hapus barang "${p.name}"?`)) return; this.api.deleteProduct(p.id).subscribe({ next: () => { this.message.set('Barang berhasil dihapus.'); this.isError.set(false); this.load(); }, error: e => { this.message.set(e.error?.message || 'Gagal menghapus barang.'); this.isError.set(true); } }); }
  protected resetForm() { this.form = this.blank(); this.editingId.set(null); this.showForm.set(false); }
  protected label(s: string) { return s === 'EXPIRED' ? 'Expired' : s === 'MENDEKATI_EXPIRED' ? 'Mendekati' : 'Layak jual'; }
}

@Component({
  selector: 'app-categories-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-heading"><div><p class="eyebrow">MASTER DATA</p><h1>Kategori</h1><p class="muted">Kelompokkan barang agar inventaris lebih teratur.</p></div></section>
    @if (message()) { <div class="notice" [class.notice-error]="isError()">{{ message() }}</div> }
    <section class="panel form-panel"><h2>{{ editingId() ? 'Ubah Kategori' : 'Tambah Kategori' }}</h2><form class="inline-form" (ngSubmit)="save()"><input name="name" [(ngModel)]="name" required maxlength="120" placeholder="Nama kategori"><button class="btn btn-primary" type="submit">{{ editingId() ? 'Simpan Perubahan' : 'Tambah' }}</button>@if (editingId()) { <button class="btn btn-outline" type="button" (click)="cancel()">Batal</button> }</form></section>
    <section class="panel"><div class="panel-heading"><h2>Daftar Kategori</h2><span class="count">{{ categories().length }} kategori</span></div>
      @if (!categories().length) { <div class="empty">Belum ada kategori.</div> } @else { <div class="table-wrap"><table><thead><tr><th>Nama Kategori</th><th>Dibuat</th><th>Aksi</th></tr></thead><tbody>@for (c of categories(); track c.id) { <tr><td class="primary-cell">{{ c.name }}</td><td>{{ c.created_at | date:'dd MMM yyyy' }}</td><td><div class="action-row"><button class="btn btn-outline btn-small" (click)="edit(c)">Edit</button><button class="btn btn-danger btn-small" (click)="remove(c)">Hapus</button></div></td></tr> }</tbody></table></div> }
    </section>
  `,
})
export class CategoriesPage implements OnInit {
  private readonly api = inject(InventoryApi);
  protected readonly categories = signal<Category[]>([]);
  protected readonly message = signal('');
  protected readonly isError = signal(false);
  protected name = '';
  protected readonly editingId = signal<number | null>(null);
  ngOnInit() { this.load(); }
  protected load() { this.api.categories().subscribe({ next: r => this.categories.set(r.data || []), error: e => { this.message.set(e.error?.message || 'Gagal memuat kategori.'); this.isError.set(true); } }); }
  protected save() {
    const value = this.name.trim(); if (!value) return;
    const req = this.editingId() ? this.api.updateCategory(this.editingId()!, value) : this.api.createCategory(value);
    req.subscribe({ next: () => { this.message.set('Kategori berhasil disimpan.'); this.isError.set(false); this.cancel(); this.load(); }, error: e => { this.message.set(e.error?.message || 'Gagal menyimpan kategori.'); this.isError.set(true); } });
  }
  protected edit(c: Category) { this.name = c.name; this.editingId.set(c.id); }
  protected cancel() { this.name = ''; this.editingId.set(null); }
  protected remove(c: Category) { if (!confirm(`Hapus kategori "${c.name}"?`)) return; this.api.deleteCategory(c.id).subscribe({ next: () => { this.message.set('Kategori berhasil dihapus.'); this.isError.set(false); this.load(); }, error: e => { this.message.set(e.error?.message || 'Kategori tidak dapat dihapus.'); this.isError.set(true); } }); }
}

@Component({
  selector: 'app-stock-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-heading"><div><p class="eyebrow">PERGERAKAN INVENTARIS</p><h1>Manajemen Stok</h1><p class="muted">Catat barang masuk dan barang keluar.</p></div></section>
    @if (message()) { <div class="notice" [class.notice-error]="isError()">{{ message() }}</div> }
    <section class="panel form-panel"><h2>Catat Pergerakan Stok</h2><form class="form-grid" (ngSubmit)="submit()">
      <label>Jenis transaksi<select name="type" [(ngModel)]="type"><option value="IN">Barang Masuk</option><option value="OUT">Barang Keluar</option></select></label>
      <label>Barang<select name="product" [(ngModel)]="productId" required><option [ngValue]="0">Pilih barang</option>@for (p of products(); track p.id) { <option [ngValue]="p.id">{{ p.name }} (stok: {{ p.stock }})</option> }</select></label>
      <label>Jumlah<input type="number" name="quantity" min="1" [(ngModel)]="quantity" required></label>
      <label>Keterangan<input name="notes" [(ngModel)]="notes" placeholder="Keterangan transaksi"></label>
      <div class="form-actions"><button class="btn btn-primary" type="submit" [disabled]="saving()">{{ saving() ? 'Menyimpan...' : 'Simpan Transaksi' }}</button></div>
    </form></section>
    <section class="panel"><div class="panel-heading"><h2>Stok Saat Ini</h2><button class="btn btn-outline btn-small" (click)="load()">Muat ulang</button></div><div class="table-wrap"><table><thead><tr><th>Barang</th><th>Kategori</th><th>Stok</th><th>Status</th></tr></thead><tbody>@for (p of products(); track p.id) { <tr><td class="primary-cell">{{ p.name }}</td><td>{{ p.category_name || '—' }}</td><td>{{ p.stock }} {{ p.unit }}</td><td>{{ p.status }}</td></tr> }</tbody></table></div></section>
  `,
})
export class StockPage implements OnInit {
  private readonly api = inject(InventoryApi);
  protected readonly products = signal<Product[]>([]);
  protected type: 'IN' | 'OUT' = 'IN';
  protected productId = 0;
  protected quantity = 1;
  protected notes = '';
  protected saving = signal(false);
  protected message = signal('');
  protected isError = signal(false);
  ngOnInit() { this.load(); }
  protected load() { this.api.products().subscribe({ next: r => this.products.set(r.data || []), error: e => { this.message.set(e.error?.message || 'Gagal mengambil stok.'); this.isError.set(true); } }); }
  protected submit() {
    if (!this.productId || !Number.isInteger(Number(this.quantity)) || this.quantity < 1) { this.message.set('Pilih barang dan masukkan jumlah yang valid.'); this.isError.set(true); return; }
    this.saving.set(true);
    this.api.moveStock(this.type, Number(this.productId), Number(this.quantity), this.notes).subscribe({
      next: () => { this.saving.set(false); this.message.set('Transaksi stok berhasil disimpan.'); this.isError.set(false); this.quantity = 1; this.notes = ''; this.load(); },
      error: e => { this.saving.set(false); this.message.set(e.error?.message || 'Transaksi stok gagal.'); this.isError.set(true); },
    });
  }
}

@Component({
  selector: 'app-expired-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page-heading"><div><p class="eyebrow">PENGAWASAN KEDALUWARSA</p><h1>Expired Monitor</h1><p class="muted">Barang kedaluwarsa dan barang yang akan kedaluwarsa dalam 30 hari.</p></div><button class="btn btn-outline" (click)="load()">Muat ulang</button></section>
    @if (error()) { <div class="notice notice-error">{{ error() }}</div> }
    <section class="panel"><div class="panel-heading"><h2>Daftar Pemantauan</h2><span class="count">{{ products().length }} barang</span></div>
      @if (!products().length) { <div class="empty">Tidak ada barang expired atau mendekati expired.</div> } @else { <div class="table-wrap"><table><thead><tr><th>Nama Barang</th><th>Kategori</th><th>Stok</th><th>Tanggal Expired</th><th>Status</th></tr></thead><tbody>@for (p of products(); track p.id) { <tr><td class="primary-cell">{{ p.name }}</td><td>{{ p.category_name || '—' }}</td><td>{{ p.stock }} {{ p.unit }}</td><td>{{ p.expired_date | date:'dd MMM yyyy' }}</td><td><span class="status" [class.status-danger]="p.status === 'EXPIRED'" [class.status-warning]="p.status === 'MENDEKATI_EXPIRED'">{{ p.status === 'EXPIRED' ? 'Expired' : 'Mendekati Expired' }}</span></td></tr> }</tbody></table></div> }
    </section>
  `,
})
export class ExpiredPage implements OnInit {
  private readonly api = inject(InventoryApi);
  protected readonly products = signal<Product[]>([]);
  protected readonly error = signal('');
  ngOnInit() { this.load(); }
  protected load() { this.api.expired().subscribe({ next: r => this.products.set(r.data || []), error: e => this.error.set(e.error?.message || 'Gagal mengambil monitor expired.') }); }
}

@Component({
  selector: 'app-transactions-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page-heading"><div><p class="eyebrow">RIWAYAT AKTIVITAS</p><h1>Transaksi</h1><p class="muted">Riwayat seluruh pergerakan barang masuk dan keluar.</p></div><button class="btn btn-outline" (click)="load()">Muat ulang</button></section>
    @if (error()) { <div class="notice notice-error">{{ error() }}</div> }
    <section class="panel"><div class="panel-heading"><h2>Riwayat Transaksi</h2><span class="count">{{ transactions().length }} transaksi terakhir</span></div>
      @if (!transactions().length) { <div class="empty">Belum ada transaksi stok.</div> } @else { <div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Nama Barang</th><th>Jenis</th><th>Jumlah</th><th>Keterangan</th><th>Petugas</th></tr></thead><tbody>@for (t of transactions(); track t.id) { <tr><td>{{ t.created_at | date:'dd MMM yyyy, HH:mm' }}</td><td class="primary-cell">{{ t.product_name }}</td><td><span class="status" [class.status-good]="t.type === 'IN'" [class.status-danger]="t.type === 'OUT'">{{ t.type === 'IN' ? 'Barang Masuk' : 'Barang Keluar' }}</span></td><td>{{ t.quantity }}</td><td>{{ t.description || '—' }}</td><td>{{ t.performed_by_name || '—' }}</td></tr> }</tbody></table></div> }
    </section>
  `,
})
export class TransactionsPage implements OnInit {
  private readonly api = inject(InventoryApi);
  protected readonly transactions = signal<StockTransaction[]>([]);
  protected readonly error = signal('');
  ngOnInit() { this.load(); }
  protected load() { this.api.transactions().subscribe({ next: r => this.transactions.set(r.data || []), error: e => this.error.set(e.error?.message || 'Gagal mengambil riwayat transaksi.') }); }
}
