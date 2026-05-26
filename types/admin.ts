export interface AdminOrder {
  id: number | string;
  first_name: string;
  last_name: string;
  phone: string;
  location: string;
  product: string;
  quantity: number;
  order_type: string;
  delivery_date: string;
  created_at: string;
  status?: string;
}

export interface AdminStats {
  todayGratins: number;
  reservations: number;
  totalOrders: number;
  totalPlates: number;
  progress: number;
  dailyQuota: number;
}
