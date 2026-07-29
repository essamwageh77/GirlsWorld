export interface StockItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  itemPrice: number;
  sellingPrice: number;
  status: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  totalAmount: number;
  date: string;
  status: 'Pending' | 'Completed' | 'Cancelled';
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
}

export interface AppSettings {
  categories: string[];
  statuses: string[];
  expenseCategories: string[];
}

export interface User {
  username: string;
  isLoggedIn: boolean;
}

export type View = 'dashboard' | 'stock' | 'orders' | 'financials' | 'settings';
