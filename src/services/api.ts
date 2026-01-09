const API_BASE_URL = 'http://localhost:8000'

export interface Product {
  id?: number
  ad: string
  miktar: number | string
  fiyat: number | string
  olusturma_tarihi?: string
  guncelleme_tarihi?: string
}

export interface Supplier {
  id?: number
  name: string
  quality: string
  lead_time: number | string
  urun: number
  miktar: number | string
  cost: number | string
  olusturma_tarihi?: string
  guncelleme_tarihi?: string
}

export interface StockUpdateItem {
  supplier_id: number
  quantity: number
}

export interface StockUpdateRequest {
  product_id: number
  stock_updates: StockUpdateItem[]
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data?: T
  errors?: any
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
      },
    }

    const config = { ...defaultOptions, ...options }

    try {
      const response = await fetch(url, config)
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.message || 'API request failed')
      }
      
      return data
    } catch (error) {
      console.error('API Error:', error)
      throw error
    }
  }

  // Get all products
  async getProducts(): Promise<ApiResponse<Product[]>> {
    return this.request<Product[]>('/api/urunler/')
  }

  // Create new product
  async createProduct(product: Omit<Product, 'id' | 'olusturma_tarihi' | 'guncelleme_tarihi'>): Promise<ApiResponse<Product>> {
    return this.request<Product>('/api/urunler/', {
      method: 'POST',
      body: JSON.stringify(product),
    })
  }

  // Update product
  async updateProduct(id: number, product: Partial<Product>): Promise<ApiResponse<Product>> {
    return this.request<Product>(`/api/urunler/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(product),
    })
  }

  // Delete product
  async deleteProduct(id: number): Promise<ApiResponse<void>> {
    return this.request<void>(`/api/urunler/${id}/`, {
      method: 'DELETE',
    })
  }

  // Get all suppliers
  async getSuppliers(): Promise<ApiResponse<Supplier[]>> {
    return this.request<Supplier[]>('/api/suppliers/')
  }

  // Get suppliers for a specific product
  async getSuppliersByProduct(productId: number): Promise<ApiResponse<Supplier[]>> {
    return this.request<Supplier[]>(`/api/urunler/suppliers/?product_id=${productId}`)
  }

  // Create new supplier
  async createSupplier(supplier: Omit<Supplier, 'id' | 'olusturma_tarihi' | 'guncelleme_tarihi'>): Promise<ApiResponse<Supplier>> {
    return this.request<Supplier>('/api/urunler/suppliers/', {
      method: 'POST',
      body: JSON.stringify(supplier),
    })
  }

  // Update supplier
  async updateSupplier(id: number, supplier: Partial<Supplier>): Promise<ApiResponse<Supplier>> {
    return this.request<Supplier>(`/api/urunler/suppliers/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(supplier),
    })
  }

  // Delete supplier
  async deleteSupplier(id: number): Promise<ApiResponse<void>> {
    return this.request<void>(`/api/urunler/suppliers/${id}/`, {
      method: 'DELETE',
    })
  }

  // Update product stock with supplier information
  async updateProductStock(stockUpdate: StockUpdateRequest): Promise<ApiResponse<Product>> {
    return this.request<Product>('/api/urunler/update-stock/', {
      method: 'POST',
      body: JSON.stringify(stockUpdate),
    })
  }

  // Reports
  async getStockReport(): Promise<ApiResponse<any>> {
    return this.request<any>('/api/urunler/reports/stock/')
  }

  async getSupplierReport(): Promise<ApiResponse<any>> {
    return this.request<any>('/api/urunler/reports/supplier/')
  }

  // Analytics
  async getStockAnalytics(): Promise<ApiResponse<any>> {
    return this.request<any>('/api/urunler/analytics/stock/')
  }

  async getSupplierAnalytics(): Promise<ApiResponse<any>> {
    return this.request<any>('/api/urunler/analytics/supplier/')
  }

  // Charts
  async getStockCharts(): Promise<ApiResponse<any>> {
    return this.request<any>('/api/urunler/charts/stock/')
  }

  async getSupplierCharts(): Promise<ApiResponse<any>> {
    return this.request<any>('/api/urunler/charts/supplier/')
  }
}

export const apiService = new ApiService()
