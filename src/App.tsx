import { useState, useCallback, useEffect } from 'react';
import { View, Order, Client, AppSettings } from './types';
import * as store from './lib/store';

import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import OrdersList from './components/OrdersList';
import OrderForm from './components/OrderForm';
import OrderView from './components/OrderView';
import ClientsList from './components/ClientsList';
import ClientForm from './components/ClientForm';
import SettingsView from './components/SettingsView';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedId, setSelectedId] = useState<string>('');
  
  // Data state
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [settings, setSettings] = useState<AppSettings>(store.getSettings());

  // Load data
  useEffect(() => {
    setOrders(store.getOrders());
    setClients(store.getClients());
    setSettings(store.getSettings());
  }, []);

  // Navigation
  const navigate = useCallback((view: string, id?: string) => {
    setCurrentView(view as View);
    setSelectedId(id || '');
  }, []);

  // Order operations
  const handleSaveOrder = useCallback((orderData: Omit<Order, 'id' | 'createdAt'>) => {
    const saved = store.saveOrder(orderData);
    setOrders(store.getOrders());
    
    // Save prices to client for future orders
    const client = clients.find(c => c.id === orderData.clientId);
    if (client) {
      const newPrices: Record<string, number> = {};
      orderData.items.forEach(item => {
        const key = `${item.productId}_${item.presentation.replace(/\s/g, '')}`;
        newPrices[key] = item.unitPrice;
      });
      store.updateClientPrices(orderData.clientId, newPrices);
      setClients(store.getClients());
    }
    
    navigate(orderData.type === 'quote' ? 'view-quote' : 'view-order', saved.id);
  }, [clients, navigate]);

  const handleUpdateOrder = useCallback((order: Order) => {
    store.saveOrder(order);
    setOrders(store.getOrders());
  }, []);

  const handleDeleteOrder = useCallback((id: string) => {
    store.deleteOrder(id);
    setOrders(store.getOrders());
  }, []);

  // Client operations
  const handleSaveClient = useCallback((clientData: Omit<Client, 'id' | 'createdAt'> & { id?: string; createdAt?: string }) => {
    store.saveClient(clientData);
    setClients(store.getClients());
    navigate('clients');
  }, [navigate]);

  const handleDeleteClient = useCallback((id: string) => {
    store.deleteClient(id);
    setClients(store.getClients());
  }, []);

  // Settings
  const handleSaveSettings = useCallback((newSettings: AppSettings) => {
    store.saveSettings(newSettings);
    setSettings(newSettings);
  }, []);

  // Render current view
  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard
            orders={orders}
            onNavigate={navigate}
          />
        );

      case 'orders':
        return (
          <OrdersList
            orders={orders}
            type="order"
            onNew={() => navigate('new-order')}
            onView={(id) => navigate('view-order', id)}
          />
        );

      case 'quotes':
        return (
          <OrdersList
            orders={orders}
            type="quote"
            onNew={() => navigate('new-quote')}
            onView={(id) => navigate('view-quote', id)}
          />
        );

      case 'new-order':
        return (
          <OrderForm
            clients={clients}
            type="order"
            onSave={handleSaveOrder}
            onCancel={() => navigate('orders')}
          />
        );

      case 'new-quote':
        return (
          <OrderForm
            clients={clients}
            type="quote"
            onSave={handleSaveOrder}
            onCancel={() => navigate('quotes')}
          />
        );

      case 'view-order': {
        const order = orders.find(o => o.id === selectedId);
        if (!order) return <div>Pedido no encontrado</div>;
        const client = clients.find(c => c.id === order.clientId);
        return (
          <OrderView
            order={order}
            client={client}
            settings={settings}
            onBack={() => navigate('orders')}
            onUpdateOrder={handleUpdateOrder}
            onDeleteOrder={handleDeleteOrder}
          />
        );
      }

      case 'view-quote': {
        const quote = orders.find(o => o.id === selectedId);
        if (!quote) return <div>Cotización no encontrada</div>;
        const qClient = clients.find(c => c.id === quote.clientId);
        return (
          <OrderView
            order={quote}
            client={qClient}
            settings={settings}
            onBack={() => navigate('quotes')}
            onUpdateOrder={handleUpdateOrder}
            onDeleteOrder={handleDeleteOrder}
          />
        );
      }

      case 'clients':
        return (
          <ClientsList
            clients={clients}
            onNew={() => navigate('edit-client')}
            onEdit={(id) => navigate('edit-client', id)}
            onDelete={handleDeleteClient}
          />
        );

      case 'edit-client': {
        const editClient = selectedId ? clients.find(c => c.id === selectedId) : undefined;
        return (
          <ClientForm
            client={editClient}
            onSave={handleSaveClient}
            onCancel={() => navigate('clients')}
          />
        );
      }

      case 'settings':
        return (
          <SettingsView
            settings={settings}
            onSave={handleSaveSettings}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-sand-50 font-sora">
      <Sidebar
        currentView={currentView}
        onNavigate={(view) => navigate(view)}
        logoUrl={settings.logoUrl}
      />
      
      {/* Main content */}
      <main className="lg:ml-[260px] min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8 max-w-[1200px] mx-auto">
          {renderView()}
        </div>
      </main>
    </div>
  );
}
