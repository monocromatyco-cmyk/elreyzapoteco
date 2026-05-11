export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  rfc: string;
  customPrices: Record<string, number>; // key: productId_presentation, value: price
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  category: string;
  presentation: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Order {
  id: string;
  clientId: string;
  clientName: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  deposit: number;
  balance: number;
  deliveryDate: string;
  status: 'pending' | 'delivered' | 'cancelled';
  invoiced: boolean;
  notes: string;
  createdAt: string;
  type: 'order' | 'quote';
  quoteFollowUp?: 'new' | 'sent' | 'accepted' | 'rejected';
}

export interface AppSettings {
  companyName: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
  logoUrl: string;
}

export type View = 'dashboard' | 'orders' | 'quotes' | 'clients' | 'settings' | 'new-order' | 'new-quote' | 'edit-client' | 'view-order' | 'view-quote';
