export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  avatar?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  image: string;
}

export interface Product {
  id: number;
  title: string;
  code: string;
  description: string;
  price: number;
  old_price: number;
  discount_percentage: number;
  stock_quantity: number;
  category_id: number;
  category_name?: string;
  section: 'new' | 'flash' | 'special' | 'exclusive' | 'trending' | 'popular' | 'essential' | 'no_advance' | 'noyachor_exclusive' | 'discount_20' | 'discount_10' | 'discount_5' | 'others';
  delivery_time: string;
  delivery_charge: number;
  warranty: string;
  refund_policy: string;
  rating: number;
  images: string; // JSON string in DB, array in frontend
  created_at: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: number;
  user_id: number | null;
  customer_name: string;
  phone: string;
  address: string;
  payment_method: string;
  transaction_id?: string;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
}
