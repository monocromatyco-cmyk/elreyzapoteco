import { useState } from 'react';
import { Order } from '../types';
import { format } from 'date-fns';
import {
  Plus,
  Search,
  ShoppingCart,
  FileText,
  CheckCircle2,
  AlertCircle,
  Filter,
} from 'lucide-react';

interface OrdersListProps {
  orders: Order[];
  type: 'order' | 'quote';
  onNew: () => void;
  onView: (id: string) => void;
}

export default function OrdersList({ orders, type, onNew, onView }: OrdersListProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const isQuote = type === 'quote';

  const filtered = orders
    .filter(o => o.type === type)
    .filter(o => {
      if (statusFilter === 'all') return true;
      if (isQuote) return o.quoteFollowUp === statusFilter;
      return o.status === statusFilter;
    })
    .filter(o =>
      o.clientName.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  const followUpColors: Record<string, string> = {
    new: 'bg-blue-100 text-blue-700',
    sent: 'bg-amber-100 text-amber-700',
    accepted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-sand-800 flex items-center gap-2">
            {isQuote ? <FileText size={24} /> : <ShoppingCart size={24} />}
            {isQuote ? 'Cotizaciones' : 'Pedidos'}
          </h1>
          <p className="text-sand-400 text-sm">{filtered.length} {isQuote ? 'cotizaciones' : 'pedidos'}</p>
        </div>
        <button
          onClick={onNew}
          className="px-5 py-2.5 bg-sand-800 text-white rounded-xl hover:bg-sand-700 transition-colors text-sm font-medium flex items-center gap-2"
        >
          <Plus size={16} />
          {isQuote ? 'Nueva cotización' : 'Nuevo pedido'}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-sand-400" />
          <input
            type="text"
            placeholder="Buscar por cliente o folio..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-sand-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-sand-400" />
          {isQuote ? (
            <>
              {['all', 'new', 'sent', 'accepted', 'rejected'].map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    statusFilter === s
                      ? 'bg-sand-800 text-white'
                      : 'bg-sand-100 text-sand-500 hover:bg-sand-200'
                  }`}
                >
                  {s === 'all' ? 'Todos' : s === 'new' ? 'Nueva' : s === 'sent' ? 'Enviada' : s === 'accepted' ? 'Aceptada' : 'Rechazada'}
                </button>
              ))}
            </>
          ) : (
            <>
              {['all', 'pending', 'delivered', 'cancelled'].map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    statusFilter === s
                      ? 'bg-sand-800 text-white'
                      : 'bg-sand-100 text-sand-500 hover:bg-sand-200'
                  }`}
                >
                  {s === 'all' ? 'Todos' : s === 'pending' ? 'Pendiente' : s === 'delivered' ? 'Entregado' : 'Cancelado'}
                </button>
              ))}
            </>
          )}
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-sand-200 p-12 text-center">
          {isQuote ? <FileText size={40} className="text-sand-300 mx-auto mb-3" /> : <ShoppingCart size={40} className="text-sand-300 mx-auto mb-3" />}
          <p className="text-sand-400 font-medium">No hay {isQuote ? 'cotizaciones' : 'pedidos'}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((order, idx) => (
            <button
              key={order.id}
              onClick={() => onView(order.id)}
              className="animate-slide-in w-full text-left bg-white rounded-xl border border-sand-200 p-4 hover:shadow-md hover:border-sand-300 transition-all duration-200 group"
              style={{ animationDelay: `${idx * 40}ms` }}
            >
              <div className="flex items-center gap-4">
                {/* Folio */}
                <div className="flex-shrink-0 w-20 py-1 text-center bg-sand-100 rounded-lg">
                  <p className="text-[10px] text-sand-400 uppercase">Folio</p>
                  <p className="text-xs font-bold text-sand-700">{order.id.slice(0, 8).toUpperCase()}</p>
                </div>
                
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-semibold text-sand-800 truncate">{order.clientName}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
                      isQuote
                        ? followUpColors[order.quoteFollowUp || 'new']
                        : statusColors[order.status]
                    }`}>
                      {isQuote
                        ? (order.quoteFollowUp === 'new' ? 'Nueva' : order.quoteFollowUp === 'sent' ? 'Enviada' : order.quoteFollowUp === 'accepted' ? 'Aceptada' : 'Rechazada')
                        : (order.status === 'pending' ? 'Pendiente' : order.status === 'delivered' ? 'Entregado' : 'Cancelado')
                      }
                    </span>
                  </div>
                  <p className="text-xs text-sand-400">
                    {format(new Date(order.createdAt), 'dd/MM/yyyy')} • {order.items.length} producto{order.items.length > 1 ? 's' : ''}
                    {!isQuote && order.deliveryDate && ` • Entrega: ${format(new Date(order.deliveryDate + 'T12:00:00'), 'dd/MM/yyyy')}`}
                  </p>
                </div>

                {/* Amount and invoice */}
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-sand-800">${order.total.toLocaleString('es-MX')}</p>
                  {!isQuote && (
                    <div className="flex items-center justify-end gap-1 mt-0.5">
                      {order.invoiced ? (
                        <CheckCircle2 size={12} className="text-green-500" />
                      ) : (
                        <AlertCircle size={12} className="text-amber-400" />
                      )}
                      <span className="text-[10px] text-sand-400">
                        {order.invoiced ? 'Facturado' : 'Sin facturar'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
