import { } from 'react';
import { Order } from '../types';
import { format, addDays, isAfter, isBefore, isToday, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  Calendar,
  TrendingUp,
  Clock,
  Package,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
} from 'lucide-react';

interface DashboardProps {
  orders: Order[];
  onNavigate: (view: string, id?: string) => void;
}

export default function Dashboard({ orders, onNavigate }: DashboardProps) {
  const allOrders = orders.filter(o => o.type === 'order');
  const allQuotes = orders.filter(o => o.type === 'quote');
  
  // Upcoming deliveries (next 8 days)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endDate = addDays(today, 8);
  
  const upcomingDeliveries = allOrders
    .filter(o => {
      if (!o.deliveryDate || o.status === 'cancelled' || o.status === 'delivered') return false;
      const d = parseISO(o.deliveryDate);
      return (isToday(d) || isAfter(d, today)) && isBefore(d, endDate);
    })
    .sort((a, b) => a.deliveryDate.localeCompare(b.deliveryDate));

  // Quotes in follow-up
  const activeQuotes = allQuotes.filter(
    q => q.quoteFollowUp !== 'rejected' && q.status !== 'cancelled'
  );

  // Stats
  const pendingOrders = allOrders.filter(o => o.status === 'pending').length;
  const deliveredOrders = allOrders.filter(o => o.status === 'delivered').length;
  const totalRevenue = allOrders
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const pendingBalance = allOrders
    .filter(o => o.status === 'pending')
    .reduce((sum, o) => sum + o.balance, 0);

  const getDeliveryDayLabel = (dateStr: string) => {
    const d = parseISO(dateStr);
    if (isToday(d)) return 'Hoy';
    const tomorrow = addDays(today, 1);
    if (d.toDateString() === tomorrow.toDateString()) return 'Mañana';
    return format(d, "EEEE dd", { locale: es });
  };

  const getStatusColor = (followUp?: string) => {
    switch (followUp) {
      case 'new': return 'bg-blue-100 text-blue-700';
      case 'sent': return 'bg-amber-100 text-amber-700';
      case 'accepted': return 'bg-green-100 text-green-700';
      default: return 'bg-sand-200 text-sand-600';
    }
  };

  const getStatusLabel = (followUp?: string) => {
    switch (followUp) {
      case 'new': return 'Nueva';
      case 'sent': return 'Enviada';
      case 'accepted': return 'Aceptada';
      case 'rejected': return 'Rechazada';
      default: return 'Nueva';
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Welcome header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-sand-800 via-sand-700 to-sand-600 p-8 text-white">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold-500/10 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-1/3 w-32 h-32 bg-gold-400/10 rounded-full translate-y-1/2" />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-1">El Rey Zapoteco</h1>
          <p className="text-sand-300 text-sm">
            {format(today, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: es })}
          </p>
          
          {/* Quick stats ribbon */}
          <div className="mt-6 flex flex-wrap gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <Package size={18} />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingOrders}</p>
                <p className="text-[11px] text-sand-300 uppercase tracking-wide">Pendientes</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <p className="text-2xl font-bold">{deliveredOrders}</p>
                <p className="text-[11px] text-sand-300 uppercase tracking-wide">Entregados</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <TrendingUp size={18} />
              </div>
              <div>
                <p className="text-2xl font-bold">${totalRevenue.toLocaleString('es-MX', { minimumFractionDigits: 0 })}</p>
                <p className="text-[11px] text-sand-300 uppercase tracking-wide">Ventas totales</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <DollarSign size={18} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gold-400">${pendingBalance.toLocaleString('es-MX', { minimumFractionDigits: 0 })}</p>
                <p className="text-[11px] text-sand-300 uppercase tracking-wide">Por cobrar</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Two column layout */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Upcoming deliveries - Timeline style */}
        <div className="xl:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar size={18} className="text-sand-500" />
              <h2 className="font-semibold text-sand-800 text-lg">Entregas próximos 8 días</h2>
            </div>
            <button
              onClick={() => onNavigate('orders')}
              className="text-sm text-sand-500 hover:text-sand-700 flex items-center gap-1 transition-colors"
            >
              Ver todos <ArrowRight size={14} />
            </button>
          </div>

          {upcomingDeliveries.length === 0 ? (
            <div className="bg-white rounded-2xl border border-sand-200 p-12 text-center">
              <Calendar size={40} className="text-sand-300 mx-auto mb-3" />
              <p className="text-sand-400 font-medium">Sin entregas programadas</p>
              <p className="text-sand-300 text-sm mt-1">Los próximos 8 días están libres</p>
            </div>
          ) : (
            <div className="space-y-2">
              {upcomingDeliveries.map((order, idx) => {
                const dayLabel = getDeliveryDayLabel(order.deliveryDate);
                const isUrgent = isToday(parseISO(order.deliveryDate));
                
                return (
                  <div
                    key={order.id}
                    className="animate-slide-in group"
                    style={{ animationDelay: `${idx * 60}ms` }}
                  >
                    <button
                      onClick={() => onNavigate('view-order', order.id)}
                      className={`w-full text-left bg-white rounded-xl border transition-all duration-200 hover:shadow-md p-4 flex items-center gap-4 ${
                        isUrgent ? 'border-gold-400 shadow-sm shadow-gold-400/20' : 'border-sand-200 hover:border-sand-300'
                      }`}
                    >
                      {/* Day indicator */}
                      <div className={`flex-shrink-0 w-16 text-center py-2 rounded-lg ${
                        isUrgent ? 'bg-gold-500 text-white' : 'bg-sand-100 text-sand-600'
                      }`}>
                        <p className="text-[10px] uppercase font-semibold tracking-wide">
                          {dayLabel.split(' ')[0]}
                        </p>
                        <p className="text-lg font-bold leading-tight">
                          {isUrgent ? 'HOY' : dayLabel.split(' ')[1] || ''}
                        </p>
                      </div>
                      
                      {/* Order info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sand-800 truncate">{order.clientName}</p>
                          {!order.invoiced && (
                            <span className="flex-shrink-0 text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 font-medium">
                              Sin facturar
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-sand-400 truncate">
                          {order.items.length} producto{order.items.length > 1 ? 's' : ''} • 
                          {order.items.map(i => `${i.productName} ${i.presentation}`).join(', ')}
                        </p>
                      </div>
                      
                      {/* Amount */}
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-sand-800">${order.total.toLocaleString('es-MX')}</p>
                        {order.balance > 0 && (
                          <p className="text-xs text-danger">Saldo: ${order.balance.toLocaleString('es-MX')}</p>
                        )}
                      </div>
                      
                      <ArrowRight size={16} className="text-sand-300 group-hover:text-sand-500 transition-colors flex-shrink-0" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quotes in follow-up */}
        <div className="xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-sand-500" />
              <h2 className="font-semibold text-sand-800 text-lg">Cotizaciones</h2>
            </div>
            <button
              onClick={() => onNavigate('quotes')}
              className="text-sm text-sand-500 hover:text-sand-700 flex items-center gap-1 transition-colors"
            >
              Ver todas <ArrowRight size={14} />
            </button>
          </div>

          {activeQuotes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-sand-200 p-12 text-center">
              <FileText size={40} className="text-sand-300 mx-auto mb-3" />
              <p className="text-sand-400 font-medium">Sin cotizaciones activas</p>
            </div>
          ) : (
            <div className="space-y-2">
              {activeQuotes.slice(0, 8).map((quote, idx) => (
                <button
                  key={quote.id}
                  onClick={() => onNavigate('view-quote', quote.id)}
                  className="animate-slide-in w-full text-left bg-white rounded-xl border border-sand-200 p-4 hover:shadow-md hover:border-sand-300 transition-all duration-200 group"
                  style={{ animationDelay: `${idx * 60}ms` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sand-800 truncate">{quote.clientName}</p>
                      <p className="text-xs text-sand-400 mt-0.5">
                        {format(new Date(quote.createdAt), 'dd/MM/yyyy')}
                      </p>
                    </div>
                    <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold uppercase tracking-wide flex-shrink-0 ${getStatusColor(quote.quoteFollowUp)}`}>
                      {getStatusLabel(quote.quoteFollowUp)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-sm text-sand-500">
                      {quote.items.length} producto{quote.items.length > 1 ? 's' : ''}
                    </p>
                    <p className="font-bold text-sand-700">${quote.total.toLocaleString('es-MX')}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent activity */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Clock size={18} className="text-sand-500" />
          <h2 className="font-semibold text-sand-800 text-lg">Actividad reciente</h2>
        </div>
        
        {allOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-sand-200 p-12 text-center">
            <Package size={40} className="text-sand-300 mx-auto mb-3" />
            <p className="text-sand-400 font-medium">No hay pedidos registrados</p>
            <button
              onClick={() => onNavigate('new-order')}
              className="mt-4 px-6 py-2.5 bg-sand-800 text-white rounded-xl hover:bg-sand-700 transition-colors text-sm font-medium"
            >
              Crear primer pedido
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-sand-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-sand-100">
                    <th className="text-left px-5 py-3 text-[11px] font-semibold text-sand-400 uppercase tracking-wider">Cliente</th>
                    <th className="text-left px-5 py-3 text-[11px] font-semibold text-sand-400 uppercase tracking-wider">Fecha</th>
                    <th className="text-left px-5 py-3 text-[11px] font-semibold text-sand-400 uppercase tracking-wider">Total</th>
                    <th className="text-left px-5 py-3 text-[11px] font-semibold text-sand-400 uppercase tracking-wider">Estado</th>
                    <th className="text-left px-5 py-3 text-[11px] font-semibold text-sand-400 uppercase tracking-wider">Factura</th>
                  </tr>
                </thead>
                <tbody>
                  {allOrders
                    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                    .slice(0, 5)
                    .map(order => (
                      <tr
                        key={order.id}
                        onClick={() => onNavigate('view-order', order.id)}
                        className="border-b border-sand-50 hover:bg-sand-50 cursor-pointer transition-colors"
                      >
                        <td className="px-5 py-3">
                          <p className="font-medium text-sand-800 text-sm">{order.clientName}</p>
                        </td>
                        <td className="px-5 py-3 text-sm text-sand-500">
                          {format(new Date(order.createdAt), 'dd/MM/yyyy')}
                        </td>
                        <td className="px-5 py-3">
                          <p className="font-semibold text-sand-800 text-sm">${order.total.toLocaleString('es-MX')}</p>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`text-[11px] px-2.5 py-1 rounded-full font-medium ${
                            order.status === 'delivered'
                              ? 'bg-green-100 text-green-700'
                              : order.status === 'cancelled'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {order.status === 'delivered' ? 'Entregado' : order.status === 'cancelled' ? 'Cancelado' : 'Pendiente'}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          {order.invoiced ? (
                            <CheckCircle2 size={16} className="text-green-500" />
                          ) : (
                            <AlertCircle size={16} className="text-amber-400" />
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
