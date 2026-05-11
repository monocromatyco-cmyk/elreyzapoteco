import { Client, Order, AppSettings } from '../types';
import { v4 as uuidv4 } from 'uuid';

const KEYS = {
  clients: 'erz_clients',
  orders: 'erz_orders',
  settings: 'erz_settings',
};

function getItem<T>(key: string, defaultValue: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---- CLIENTS ----
export function getClients(): Client[] {
  return getItem<Client[]>(KEYS.clients, []);
}

export function getClient(id: string): Client | undefined {
  return getClients().find(c => c.id === id);
}

export function saveClient(client: Omit<Client, 'id' | 'createdAt'> & { id?: string; createdAt?: string }): Client {
  const clients = getClients();
  const existing = client.id ? clients.findIndex(c => c.id === client.id) : -1;
  
  const saved: Client = {
    ...client,
    id: client.id || uuidv4(),
    createdAt: client.createdAt || new Date().toISOString(),
  };
  
  if (existing >= 0) {
    clients[existing] = saved;
  } else {
    clients.push(saved);
  }
  
  setItem(KEYS.clients, clients);
  return saved;
}

export function deleteClient(id: string): void {
  const clients = getClients().filter(c => c.id !== id);
  setItem(KEYS.clients, clients);
}

export function updateClientPrices(clientId: string, prices: Record<string, number>): void {
  const clients = getClients();
  const idx = clients.findIndex(c => c.id === clientId);
  if (idx >= 0) {
    clients[idx].customPrices = { ...clients[idx].customPrices, ...prices };
    setItem(KEYS.clients, clients);
  }
}

// ---- ORDERS ----
export function getOrders(): Order[] {
  return getItem<Order[]>(KEYS.orders, []);
}

export function getOrder(id: string): Order | undefined {
  return getOrders().find(o => o.id === id);
}

export function saveOrder(order: Omit<Order, 'id' | 'createdAt'> & { id?: string; createdAt?: string }): Order {
  const orders = getOrders();
  const existing = order.id ? orders.findIndex(o => o.id === order.id) : -1;
  
  const saved: Order = {
    ...order,
    id: order.id || uuidv4(),
    createdAt: order.createdAt || new Date().toISOString(),
  };
  
  if (existing >= 0) {
    orders[existing] = saved;
  } else {
    orders.push(saved);
  }
  
  setItem(KEYS.orders, orders);
  return saved;
}

export function deleteOrder(id: string): void {
  const orders = getOrders().filter(o => o.id !== id);
  setItem(KEYS.orders, orders);
}

export function toggleInvoiced(id: string): void {
  const orders = getOrders();
  const idx = orders.findIndex(o => o.id === id);
  if (idx >= 0) {
    orders[idx].invoiced = !orders[idx].invoiced;
    setItem(KEYS.orders, orders);
  }
}

// ---- SETTINGS ----
export function getSettings(): AppSettings {
  return getItem<AppSettings>(KEYS.settings, {
    companyName: 'El Rey Zapoteco',
    companyEmail: 'ventas@elreyzapoteco.com',
    companyPhone: '',
    companyAddress: 'Oaxaca, México',
    logoUrl: '',
  });
}

export function saveSettings(settings: AppSettings): void {
  setItem(KEYS.settings, settings);
}
