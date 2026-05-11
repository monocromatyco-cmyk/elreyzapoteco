import { useState } from 'react';
import { Order, Client, AppSettings } from '../types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { downloadPDF, printPDF } from '../lib/pdf';
import { sendOrderConfirmationEmail } from '../lib/email';
import {
  ArrowLeft,
  Download,
  Printer,
  Mail,
  CheckCircle2,
  XCircle,
  Truck,
  Clock,
  FileCheck,
  ChevronDown,
} from 'lucide-react';

interface OrderViewProps {
  order: Order;
  client?: Client;
  settings: AppSettings;
  onBack: () => void;
  onUpdateOrder: (order: Order) => void;
  onDeleteOrder: (id: string) => void;
}

export default function OrderView({ order, client, settings, onBack, onUpdateOrder, onDeleteOrder }: OrderViewProps) {
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showFollowUpMenu, setShowFollowUpMenu] = useState(false);
  const isQuote = order.type === 'quote';

  const handleToggleInvoiced = () => {
    onUpdateOrder({ ...order, invoiced: !order.invoiced });
  };

  const handleStatusChange = (status: 'pending' | 'delivered' | 'cancelled') => {
    onUpdateOrder({ ...order, status });
    setShowStatusMenu(false);
  };

  const handleFollowUpChange = (followUp: 'new' | 'sent' | 'accepted' | 'rejected') => {
    onUpdateOrder({ ...order, quoteFollowUp: followUp });
    setShowFollowUpMenu(false);
  };

  const handleSendEmail = () => {
    if (client?.email) {
      sendOrderConfirmationEmail(order, client.email, settings);
    }
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  const statusLabels: Record<string, string> = {
    pending: 'Pendiente',
    delivered: 'Entregado',
    cancelled: 'Cancelado',
  };

  const followUpColors: Record<string, string> = {
    new: 'bg-blue-100 text-blue-700',
    sent: 'bg-amber-100 text-amber-700',
    accepted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };

  const followUpLabels: Record<string, string> = {
    new: 'Nueva',
    sent: 'Enviada',
    accepted: 'Aceptada',
    rejected: 'Rechazada',
  };

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-sand-100 text-sand-600 hover:bg-sand-200 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-sand-800">
              {isQuote ? 'Cotización' : 'Pedido'} #{order.id.slice(0, 8).toUpperCase()}
            </h1>
            <p className="text-sand-400 text-sm">
              Creado el {format(new Date(order.createdAt), "dd 'de' MMMM 'de' yyyy", { locale: es })}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {/* Status bar */}
        <div className="bg-white rounded-2xl border border-sand-200 p-5 flex flex-wrap items-center gap-3">
          {/* Status / Follow-up */}
          {isQuote ? (
            <div className="relative">
              <button
                onClick={() => setShowFollowUpMenu(!showFollowUpMenu)}
                className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 ${followUpColors[order.quoteFollowUp || 'new']}`}
              >
                {followUpLabels[order.quoteFollowUp || 'new']}
                <ChevronDown size={14} />
              </button>
              {showFollowUpMenu && (
                <div className="absolute top-full left-0 mt-1 bg-white border border-sand-200 rounded-xl shadow-lg overflow-hidden z-10">
                  {(['new', 'sent', 'accepted', 'rejected'] as const).map(fu => (
                    <button
                      key={fu}
                      onClick={() => handleFollowUpChange(fu)}
                      className="w-full text-left px-4 py-2.5 hover:bg-sand-50 text-sm transition-colors"
                    >
                      {followUpLabels[fu]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setShowStatusMenu(!showStatusMenu)}
                className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 ${statusColors[order.status]}`}
              >
                {order.status === 'pending' && <Clock size={14} />}
                {order.status === 'delivered' && <Truck size={14} />}
                {order.status === 'cancelled' && <XCircle size={14} />}
                {statusLabels[order.status]}
                <ChevronDown size={14} />
              </button>
              {showStatusMenu && (
                <div className="absolute top-full left-0 mt-1 bg-white border border-sand-200 rounded-xl shadow-lg overflow-hidden z-10">
                  {(['pending', 'delivered', 'cancelled'] as const).map(s => (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(s)}
                      className="w-full text-left px-4 py-2.5 hover:bg-sand-50 text-sm transition-colors"
                    >
                      {statusLabels[s]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Invoice toggle (orders only) */}
          {!isQuote && (
            <button
              onClick={handleToggleInvoiced}
              className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors ${
                order.invoiced
                  ? 'bg-green-100 text-green-700'
                  : 'bg-sand-100 text-sand-500 hover:bg-sand-200'
              }`}
            >
              {order.invoiced ? <FileCheck size={14} /> : <CheckCircle2 size={14} />}
              {order.invoiced ? 'Facturado' : 'Sin facturar'}
            </button>
          )}

          <div className="flex-1" />

          {/* Actions */}
          <button
            onClick={() => downloadPDF(order, settings)}
            className="p-2.5 rounded-xl bg-sand-100 text-sand-600 hover:bg-sand-200 transition-colors"
            title="Descargar PDF"
          >
            <Download size={18} />
          </button>
          <button
            onClick={() => printPDF(order, settings)}
            className="p-2.5 rounded-xl bg-sand-100 text-sand-600 hover:bg-sand-200 transition-colors"
            title="Imprimir"
          >
            <Printer size={18} />
          </button>
          {client?.email && (
            <button
              onClick={handleSendEmail}
              className="px-4 py-2.5 rounded-xl bg-sand-800 text-white hover:bg-sand-700 transition-colors text-sm font-medium flex items-center gap-2"
            >
              <Mail size={16} />
              Enviar email
            </button>
          )}
        </div>

        {/* Client info */}
        <div className="bg-white rounded-2xl border border-sand-200 p-6">
          <h3 className="font-semibold text-sand-700 mb-3 text-sm uppercase tracking-wider">Cliente</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-sand-400">Nombre</p>
              <p className="font-medium text-sand-800">{order.clientName}</p>
            </div>
            {client && (
              <>
                <div>
                  <p className="text-sand-400">Email</p>
                  <p className="font-medium text-sand-800">{client.email || '—'}</p>
                </div>
                <div>
                  <p className="text-sand-400">Teléfono</p>
                  <p className="font-medium text-sand-800">{client.phone || '—'}</p>
                </div>
              </>
            )}
          </div>
          {!isQuote && order.deliveryDate && (
            <div className="mt-4 pt-4 border-t border-sand-100">
              <p className="text-sand-400 text-sm">Fecha de entrega</p>
              <p className="font-medium text-sand-800">
                {format(new Date(order.deliveryDate + 'T12:00:00'), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: es })}
              </p>
            </div>
          )}
        </div>

        {/* Items */}
        <div className="bg-white rounded-2xl border border-sand-200 overflow-hidden">
          <div className="p-5 border-b border-sand-100">
            <h3 className="font-semibold text-sand-700 text-sm uppercase tracking-wider">Productos</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-sand-100 bg-sand-50/50">
                  <th className="text-left px-5 py-3 text-[11px] font-semibold text-sand-400 uppercase tracking-wider">Producto</th>
                  <th className="text-left px-5 py-3 text-[11px] font-semibold text-sand-400 uppercase tracking-wider">Presentación</th>
                  <th className="text-center px-5 py-3 text-[11px] font-semibold text-sand-400 uppercase tracking-wider">Cantidad</th>
                  <th className="text-right px-5 py-3 text-[11px] font-semibold text-sand-400 uppercase tracking-wider">P. Unitario</th>
                  <th className="text-right px-5 py-3 text-[11px] font-semibold text-sand-400 uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, idx) => (
                  <tr key={idx} className="border-b border-sand-50 last:border-0">
                    <td className="px-5 py-3">
                      <p className="font-medium text-sand-800 text-sm">{item.productName}</p>
                      <p className="text-xs text-sand-400">{item.category}</p>
                    </td>
                    <td className="px-5 py-3 text-sm text-sand-600">{item.presentation}</td>
                    <td className="px-5 py-3 text-sm text-sand-600 text-center">{item.quantity}</td>
                    <td className="px-5 py-3 text-sm text-sand-600 text-right">${item.unitPrice.toFixed(2)}</td>
                    <td className="px-5 py-3 text-sm font-semibold text-sand-800 text-right">${item.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Totals */}
          <div className="border-t border-sand-200 bg-sand-50/50 p-5">
            <div className="max-w-xs ml-auto space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-sand-500">Subtotal</span>
                <span className="font-medium text-sand-700">${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t border-sand-200 pt-2">
                <span className="text-sand-700">Total</span>
                <span className="text-sand-900">${order.total.toFixed(2)}</span>
              </div>
              {!isQuote && order.deposit > 0 && (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">Abono</span>
                    <span className="text-green-600 font-medium">-${order.deposit.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-danger border-t border-sand-200 pt-2">
                    <span>Saldo pendiente</span>
                    <span>${order.balance.toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Notes */}
        {order.notes && (
          <div className="bg-white rounded-2xl border border-sand-200 p-6">
            <h3 className="font-semibold text-sand-700 mb-2 text-sm uppercase tracking-wider">Notas</h3>
            <p className="text-sand-600 text-sm whitespace-pre-wrap">{order.notes}</p>
          </div>
        )}

        {/* Delete */}
        <div className="flex justify-end">
          <button
            onClick={() => {
              if (confirm(`¿Eliminar este ${isQuote ? 'cotización' : 'pedido'}?`)) {
                onDeleteOrder(order.id);
                onBack();
              }
            }}
            className="px-4 py-2 text-sm text-danger hover:bg-red-50 rounded-xl transition-colors"
          >
            Eliminar {isQuote ? 'cotización' : 'pedido'}
          </button>
        </div>
      </div>
    </div>
  );
}
