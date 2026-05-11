import { useState } from 'react';
import { Client } from '../types';
import { PRODUCTS, CATEGORIES, getProductKey } from '../data/products';
import {
  ArrowLeft,
  Save,
  User,
  Tag,
  ChevronDown,
  ChevronRight,

} from 'lucide-react';

interface ClientFormProps {
  client?: Client;
  onSave: (client: Omit<Client, 'id' | 'createdAt'> & { id?: string; createdAt?: string }) => void;
  onCancel: () => void;
}

export default function ClientForm({ client, onSave, onCancel }: ClientFormProps) {
  const [name, setName] = useState(client?.name || '');
  const [email, setEmail] = useState(client?.email || '');
  const [phone, setPhone] = useState(client?.phone || '');
  const [address, setAddress] = useState(client?.address || '');
  const [rfc, setRfc] = useState(client?.rfc || '');
  const [customPrices, setCustomPrices] = useState<Record<string, number>>(client?.customPrices || {});
  
  // Price configuration
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const toggleCategory = (cat: string) => {
    const next = new Set(expandedCategories);
    if (next.has(cat)) next.delete(cat);
    else next.add(cat);
    setExpandedCategories(next);
  };

  const updatePrice = (productId: string, presentation: string, price: number) => {
    const key = getProductKey(productId, presentation);
    if (price <= 0) {
      const next = { ...customPrices };
      delete next[key];
      setCustomPrices(next);
    } else {
      setCustomPrices({ ...customPrices, [key]: price });
    }
  };

  const getPrice = (productId: string, presentation: string): number => {
    const key = getProductKey(productId, presentation);
    return customPrices[key] || 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    onSave({
      id: client?.id,
      createdAt: client?.createdAt,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      rfc: rfc.trim(),
      customPrices,
    });
  };

  const priceCount = Object.keys(customPrices).length;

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
            <User size={24} />
            {client ? 'Editar Cliente' : 'Nuevo Cliente'}
          </h1>
          <p className="text-sand-400 text-sm">Información y precios personalizados</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-2xl border border-sand-200 p-6">
          <h3 className="font-semibold text-sand-700 mb-4 text-sm uppercase tracking-wider">Información del cliente</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-sand-500 mb-1">Nombre *</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                placeholder="Nombre del cliente"
                className="w-full px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
              />
            </div>
            <div>
              <label className="block text-sm text-sand-500 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="email@ejemplo.com"
                className="w-full px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
              />
            </div>
            <div>
              <label className="block text-sm text-sand-500 mb-1">Teléfono</label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="9511234567"
                className="w-full px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
              />
            </div>
            <div>
              <label className="block text-sm text-sand-500 mb-1">RFC</label>
              <input
                type="text"
                value={rfc}
                onChange={e => setRfc(e.target.value)}
                placeholder="RFC"
                className="w-full px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-sand-500 mb-1">Dirección</label>
              <input
                type="text"
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="Dirección completa"
                className="w-full px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
              />
            </div>
          </div>
        </div>

        {/* Custom Prices */}
        <div className="bg-white rounded-2xl border border-sand-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-sand-700 text-sm uppercase tracking-wider flex items-center gap-2">
                <Tag size={16} />
                Precios Personalizados
              </h3>
              <p className="text-xs text-sand-400 mt-1">
                {priceCount} precio{priceCount !== 1 ? 's' : ''} configurado{priceCount !== 1 ? 's' : ''}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {CATEGORIES.map(category => {
              const isExpanded = expandedCategories.has(category);
              const categoryProducts = PRODUCTS.filter(p => p.category === category);
              const categoryPriceCount = categoryProducts.reduce((count, p) => {
                return count + p.presentations.filter(pr => getPrice(p.id, pr) > 0).length;
              }, 0);

              return (
                <div key={category} className="border border-sand-100 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggleCategory(category)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-sand-50 hover:bg-sand-100 transition-colors"
                  >
                    <span className="font-medium text-sand-700 text-sm">{category}</span>
                    <div className="flex items-center gap-2">
                      {categoryPriceCount > 0 && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold-100 text-gold-700 font-medium">
                          {categoryPriceCount} precios
                        </span>
                      )}
                      {isExpanded ? <ChevronDown size={16} className="text-sand-400" /> : <ChevronRight size={16} className="text-sand-400" />}
                    </div>
                  </button>
                  
                  {isExpanded && (
                    <div className="p-4 space-y-4">
                      {categoryProducts.map(product => (
                        <div key={product.id}>
                          <p className="font-medium text-sand-700 text-sm mb-2">{product.name}</p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                            {product.presentations.map(pres => {
                              const price = getPrice(product.id, pres);
                              return (
                                <div key={pres} className="relative">
                                  <label className="text-[10px] text-sand-400 mb-0.5 block">{pres}</label>
                                  <div className="relative">
                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-sand-400 text-xs">$</span>
                                    <input
                                      type="number"
                                      min="0"
                                      step="0.01"
                                      value={price || ''}
                                      onChange={e => updatePrice(product.id, pres, parseFloat(e.target.value) || 0)}
                                      placeholder="0"
                                      className={`w-full pl-5 pr-2 py-1.5 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-gold-400/50 ${
                                        price > 0 ? 'border-gold-300 bg-gold-50' : 'border-sand-200 bg-sand-50'
                                      }`}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 text-sm text-sand-500 hover:text-sand-700 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-8 py-3 bg-sand-800 text-white rounded-xl hover:bg-sand-700 transition-colors text-sm font-medium flex items-center gap-2"
          >
            <Save size={16} />
            {client ? 'Actualizar Cliente' : 'Crear Cliente'}
          </button>
        </div>
      </form>
    </div>
  );
}
