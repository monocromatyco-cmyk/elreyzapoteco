import { useState } from 'react';
import { Client, Order, OrderItem } from '../types';
import { PRODUCTS, CATEGORIES, getProductKey } from '../data/products';
import {
  Plus,
  Trash2,
  Search,
  ChevronDown,
  ShoppingCart,
  FileText,
  ArrowLeft,
} from 'lucide-react';

interface OrderFormProps {
  clients: Client[];
  type: 'order' | 'quote';
  onSave: (order: Omit<Order, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

export default function OrderForm({ clients, type, onSave, onCancel }: OrderFormProps) {
  const [clientId, setClientId] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deposit, setDeposit] = useState(0);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<OrderItem[]>([]);
  const [clientSearch, setClientSearch] = useState('');
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  
  // Product selection state
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedPresentation, setSelectedPresentation] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [customPrice, setCustomPrice] = useState<number | ''>('');

  const selectedClient = clients.find(c => c.id === clientId);
  
  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(clientSearch.toLowerCase())
  );

  const filteredProducts = selectedCategory
    ? PRODUCTS.filter(p => p.category === selectedCategory)
    : PRODUCTS;

  const currentProduct = PRODUCTS.find(p => p.id === selectedProduct);

  const getClientPrice = (productId: string, presentation: string): number => {
    if (!selectedClient) return 0;
    const key = getProductKey(productId, presentation);
    return selectedClient.customPrices[key] || 0;
  };

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const total = subtotal;
  const balance = total - deposit;

  const addItem = () => {
    if (!selectedProduct || !selectedPresentation || quantity < 1) return;
    
    const product = PRODUCTS.find(p => p.id === selectedProduct)!;
    const unitPrice = customPrice !== '' ? customPrice : getClientPrice(selectedProduct, selectedPresentation);
    
    // Check if item already exists
    const existingIdx = items.findIndex(
      i => i.productId === selectedProduct && i.presentation === selectedPresentation
    );
    
    if (existingIdx >= 0) {
      const updated = [...items];
      updated[existingIdx].quantity += quantity;
      updated[existingIdx].unitPrice = unitPrice;
      updated[existingIdx].total = updated[existingIdx].quantity * unitPrice;
      setItems(updated);
    } else {
      setItems([
        ...items,
        {
          productId: selectedProduct,
          productName: product.name,
          category: product.category,
          presentation: selectedPresentation,
          quantity,
          unitPrice,
          total: quantity * unitPrice,
        },
      ]);
    }
    
    setSelectedProduct('');
    setSelectedPresentation('');
    setQuantity(1);
    setCustomPrice('');
  };

  const removeItem = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const handleSubmit = () => {
    if (!clientId || items.length === 0) return;
    
    onSave({
      clientId,
      clientName: selectedClient?.name || '',
      items,
      subtotal,
      total,
      deposit: type === 'quote' ? 0 : deposit,
      balance: type === 'quote' ? total : balance,
      deliveryDate,
      status: 'pending',
      invoiced: false,
      notes,
      type,
      quoteFollowUp: type === 'quote' ? 'new' : undefined,
    });
  };

  const isQuote = type === 'quote';

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={onCancel}
          className="p-2 rounded-xl bg-sand-100 text-sand-600 hover:bg-sand-200 transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-sand-800 flex items-center gap-2">
            {isQuote ? <FileText size={24} /> : <ShoppingCart size={24} />}
            {isQuote ? 'Nueva Cotización' : 'Nuevo Pedido'}
          </h1>
          <p className="text-sand-400 text-sm">Completa los datos para generar el {isQuote ? 'cotización' : 'pedido'}</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Client Selection */}
        <div className="bg-white rounded-2xl border border-sand-200 p-6">
          <h3 className="font-semibold text-sand-700 mb-4 text-sm uppercase tracking-wider">Cliente</h3>
          
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-sand-400" />
            <input
              type="text"
              placeholder="Buscar cliente..."
              value={clientSearch}
              onChange={e => {
                setClientSearch(e.target.value);
                setShowClientDropdown(true);
              }}
              onFocus={() => setShowClientDropdown(true)}
              className="w-full pl-10 pr-4 py-3 border border-sand-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 bg-sand-50 text-sm"
            />
            
            {showClientDropdown && filteredClients.length > 0 && (
              <div className="absolute z-20 w-full mt-1 bg-white border border-sand-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                {filteredClients.map(client => (
                  <button
                    key={client.id}
                    onClick={() => {
                      setClientId(client.id);
                      setClientSearch(client.name);
                      setShowClientDropdown(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-sand-50 text-sm transition-colors border-b border-sand-50 last:border-0"
                  >
                    <p className="font-medium text-sand-800">{client.name}</p>
                    <p className="text-xs text-sand-400">{client.email} • {client.phone}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
          
          {selectedClient && (
            <div className="mt-3 p-3 bg-sand-50 rounded-xl text-sm">
              <p className="font-medium text-sand-700">{selectedClient.name}</p>
              <p className="text-sand-400">{selectedClient.email} • {selectedClient.phone}</p>
            </div>
          )}
        </div>

        {/* Product Selection */}
        <div className="bg-white rounded-2xl border border-sand-200 p-6">
          <h3 className="font-semibold text-sand-700 mb-4 text-sm uppercase tracking-wider">Agregar Productos</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            {/* Category */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={e => {
                  setSelectedCategory(e.target.value);
                  setSelectedProduct('');
                  setSelectedPresentation('');
                }}
                className="w-full appearance-none px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 pr-10"
              >
                <option value="">Categoría</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-sand-400 pointer-events-none" />
            </div>

            {/* Product */}
            <div className="relative">
              <select
                value={selectedProduct}
                onChange={e => {
                  setSelectedProduct(e.target.value);
                  setSelectedPresentation('');
                  setCustomPrice('');
                }}
                className="w-full appearance-none px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 pr-10"
              >
                <option value="">Producto</option>
                {filteredProducts.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-sand-400 pointer-events-none" />
            </div>

            {/* Presentation */}
            <div className="relative">
              <select
                value={selectedPresentation}
                onChange={e => {
                  setSelectedPresentation(e.target.value);
                  if (selectedClient && selectedProduct) {
                    const price = getClientPrice(selectedProduct, e.target.value);
                    if (price > 0) setCustomPrice(price);
                  }
                }}
                disabled={!currentProduct}
                className="w-full appearance-none px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 pr-10 disabled:opacity-50"
              >
                <option value="">Presentación</option>
                {currentProduct?.presentations.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-sand-400 pointer-events-none" />
            </div>

            {/* Quantity */}
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={e => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              placeholder="Cantidad"
              className="w-full px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {/* Price */}
            <div className="flex-1">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sand-400 text-sm">$</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={customPrice}
                  onChange={e => setCustomPrice(e.target.value ? parseFloat(e.target.value) : '')}
                  placeholder="Precio unitario"
                  className="w-full pl-7 pr-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
                />
              </div>
              {selectedClient && selectedProduct && selectedPresentation && getClientPrice(selectedProduct, selectedPresentation) > 0 && (
                <p className="text-xs text-green-600 mt-1">
                  Precio guardado para este cliente: ${getClientPrice(selectedProduct, selectedPresentation).toFixed(2)}
                </p>
              )}
            </div>
            
            <button
              onClick={addItem}
              disabled={!selectedProduct || !selectedPresentation || !customPrice}
              className="px-6 py-3 bg-sand-800 text-white rounded-xl hover:bg-sand-700 transition-colors text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus size={16} />
              Agregar
            </button>
          </div>
        </div>

        {/* Items List */}
        {items.length > 0 && (
          <div className="bg-white rounded-2xl border border-sand-200 overflow-hidden">
            <div className="p-4 border-b border-sand-100">
              <h3 className="font-semibold text-sand-700 text-sm uppercase tracking-wider">
                Productos ({items.length})
              </h3>
            </div>
            <div className="divide-y divide-sand-50">
              {items.map((item, idx) => (
                <div key={idx} className="p-4 flex items-center gap-4 hover:bg-sand-50/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sand-800 text-sm">{item.productName}</p>
                    <p className="text-xs text-sand-400">{item.category} • {item.presentation}</p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="text-sand-500">{item.quantity} × ${item.unitPrice.toFixed(2)}</p>
                    <p className="font-bold text-sand-800">${item.total.toFixed(2)}</p>
                  </div>
                  <button
                    onClick={() => removeItem(idx)}
                    className="p-2 text-sand-400 hover:text-danger hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Details */}
        <div className="bg-white rounded-2xl border border-sand-200 p-6">
          <h3 className="font-semibold text-sand-700 mb-4 text-sm uppercase tracking-wider">Detalles</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {!isQuote && (
              <>
                <div>
                  <label className="block text-sm text-sand-500 mb-1">Fecha de entrega</label>
                  <input
                    type="date"
                    value={deliveryDate}
                    onChange={e => setDeliveryDate(e.target.value)}
                    className="w-full px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
                  />
                </div>
                <div>
                  <label className="block text-sm text-sand-500 mb-1">Abono</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sand-400 text-sm">$</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={deposit || ''}
                      onChange={e => setDeposit(parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      className="w-full pl-7 pr-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
                    />
                  </div>
                </div>
              </>
            )}
            <div className={isQuote ? 'md:col-span-2' : 'md:col-span-2'}>
              <label className="block text-sm text-sand-500 mb-1">Notas</label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                placeholder="Notas adicionales..."
                className="w-full px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Summary & Submit */}
        <div className="bg-gradient-to-r from-sand-800 to-sand-700 rounded-2xl p-6 text-white">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-6 text-sm">
                <span className="text-sand-300">Subtotal: <span className="text-white font-medium">${subtotal.toFixed(2)}</span></span>
                {!isQuote && deposit > 0 && (
                  <span className="text-sand-300">Abono: <span className="text-green-300 font-medium">${deposit.toFixed(2)}</span></span>
                )}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-sand-300 text-sm">{isQuote ? 'Total:' : 'Saldo:'}</span>
                <span className="text-3xl font-bold text-gold-400">
                  ${isQuote ? total.toFixed(2) : balance.toFixed(2)}
                </span>
              </div>
            </div>
            
            <button
              onClick={handleSubmit}
              disabled={!clientId || items.length === 0}
              className="px-8 py-3.5 bg-gold-500 hover:bg-gold-600 text-sand-900 rounded-xl font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isQuote ? <FileText size={18} /> : <ShoppingCart size={18} />}
              {isQuote ? 'Guardar Cotización' : 'Confirmar Pedido'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
