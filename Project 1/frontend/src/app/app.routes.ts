import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { Dashboard } from './pages/dashboard/dashboard';
import {
  DashboardHome,
  ProductsPage,
  CategoriesPage,
  StockPage,
  ExpiredPage,
  TransactionsPage,
} from './pages/inventory/inventory-pages';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';

export const routes: Routes = [
  { path: 'login', component: Login, title: 'Masuk | Kopag' },
  { path: 'register', component: Register, title: 'Daftar | Kopag' },
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard],
    children: [
      { path: 'overview', component: DashboardHome, title: 'Dashboard | Kopag' },
      { path: 'products', component: ProductsPage, title: 'Data Barang | Kopag' },
      { path: 'categories', component: CategoriesPage, title: 'Kategori | Kopag' },
      { path: 'stock', component: StockPage, title: 'Manajemen Stok | Kopag' },
      { path: 'expired', component: ExpiredPage, title: 'Expired Monitor | Kopag' },
      { path: 'transactions', component: TransactionsPage, title: 'Transaksi | Kopag' },
      { path: '', pathMatch: 'full', redirectTo: 'overview' },
    ],
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' },
];
