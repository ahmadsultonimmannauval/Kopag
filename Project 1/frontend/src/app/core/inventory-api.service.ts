import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API_BASE_URL } from './api.config';

export interface Category {
  id: number;
  name: string;
  created_at?: string;
}
export interface Product {
  id: number;
  name: string;
  category_id: number | null;
  category_name?: string;
  description?: string;
  stock: number;
  unit: string;
  production_date: string;
  expired_date: string;
  status: 'LAYAK_JUAL' | 'MENDEKATI_EXPIRED' | 'EXPIRED';
}
export interface StockTransaction {
  id: number;
  product_id: number;
  product_name: string;
  type: 'IN' | 'OUT';
  quantity: number;
  description?: string;
  performed_by_name?: string;
  created_at: string;
}
export interface ApiResult<T> {
  success: boolean;
  data: T;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class InventoryApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);

  private url(path: string): string {
    return `${this.base}/api/v1/${path}`;
  }

  categories() {
    return this.http.get<ApiResult<Category[]>>(this.url('categories'));
  }
  createCategory(name: string) {
    return this.http.post<ApiResult<Category>>(this.url('categories'), { name });
  }
  updateCategory(id: number, name: string) {
    return this.http.put<ApiResult<Category>>(this.url(`categories/${id}`), { name });
  }
  deleteCategory(id: number) {
    return this.http.delete<ApiResult<unknown>>(this.url(`categories/${id}`));
  }

  products(filters: { search?: string; status?: string; category_id?: number } = {}) {
    let params = new HttpParams();
    if (filters.search) params = params.set('search', filters.search);
    if (filters.status) params = params.set('status', filters.status);
    if (filters.category_id) params = params.set('category_id', filters.category_id);
    return this.http.get<ApiResult<Product[]>>(this.url('products'), { params });
  }
  createProduct(product: Partial<Product>) {
    return this.http.post<ApiResult<Product>>(this.url('products'), product);
  }
  updateProduct(id: number, product: Partial<Product>) {
    return this.http.put<ApiResult<Product>>(this.url(`products/${id}`), product);
  }
  deleteProduct(id: number) {
    return this.http.delete<ApiResult<unknown>>(this.url(`products/${id}`));
  }

  expired() {
    return this.http.get<ApiResult<Product[]>>(this.url('expired'));
  }
  transactions() {
    return this.http.get<ApiResult<StockTransaction[]>>(this.url('transactions'));
  }
  moveStock(type: 'IN' | 'OUT', product_id: number, quantity: number, notes: string) {
    const endpoint = type === 'IN' ? 'transactions/stock-in' : 'transactions/stock-out';
    return this.http.post<ApiResult<StockTransaction>>(this.url(endpoint), {
      product_id, quantity, notes,
    });
  }
}
