import { Database } from './database.types';

// ============================================
// Database Types (dari Supabase)
// ============================================
export type DbPackage = Database['public']['Tables']['packages']['Row'];
export type DbPackageInsert =
  Database['public']['Tables']['packages']['Insert'];
export type DbPackageUpdate =
  Database['public']['Tables']['packages']['Update'];

export type DbSchedule = Database['public']['Tables']['schedules']['Row'];

// ============================================
// UI Types (untuk komponen)
// ============================================
export interface PackageItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  duration_days: number;
  base_price: number;
  description: string | null;
  ebrochure_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface PackageFormData {
  title: string;
  slug: string;
  category: string;
  duration_days: number;
  base_price: number;
  description: string | null;
  ebrochure_url: string | null;
}

// ============================================
// Filter & Response Types
// ============================================
export interface PackageFilters {
  search?: string;
  category?: string;
  is_active?: boolean;
  sort_by?:
    'title' | 'category' | 'duration_days' | 'base_price' | 'created_at';
  sort_order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface PackageListResponse {
  data: PackageItem[];
  total: number;
  page: number;
  total_pages: number;
  limit: number;
}

// ============================================
// Transform Function
// ============================================
export function toPackageItem(pkg: DbPackage): PackageItem {
  return {
    id: pkg.id,
    title: pkg.title,
    slug: pkg.slug,
    category: pkg.category,
    duration_days: pkg.duration_days,
    base_price: pkg.base_price,
    description: pkg.description,
    ebrochure_url: pkg.ebrochure_url,
    is_active: pkg.deleted_at === null,
    created_at: pkg.created_at,
    updated_at: pkg.updated_at,
    deleted_at: pkg.deleted_at,
  };
}
