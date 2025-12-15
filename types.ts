export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export enum Section {
  PRD = 'prd',
  ARCHITECTURE = 'architecture',
  DEMO_POS = 'demo_pos',
  CHAT = 'chat'
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  cost: number; // Giá vốn nhập vào
  stock: number;
  category: string;
  image?: string; // URL hình ảnh sản phẩm
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ReportData {
  date: string;
  revenue: number;
  profit: number;
}