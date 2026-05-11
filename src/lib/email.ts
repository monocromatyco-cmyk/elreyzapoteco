import { Order, AppSettings } from '../types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function sendOrderConfirmationEmail(order: Order, clientEmail: string, settings: AppSettings): void {
  const isQuote = order.type === 'quote';
  const subject = isQuote
    ? `Cotización ${order.id.slice(0, 8).toUpperCase()} - ${settings.companyName}`
    : `Confirmación de Pedido ${order.id.slice(0, 8).toUpperCase()} - ${settings.companyName}`;
  
  const itemsList = order.items
    .map(item => `• ${item.productName} (${item.presentation}) x${item.quantity} - $${item.total.toFixed(2)}`)
    .join('%0D%0A');

  const deliveryDate = order.deliveryDate
    ? format(new Date(order.deliveryDate + 'T12:00:00'), "dd 'de' MMMM 'de' yyyy", { locale: es })
    : 'Por confirmar';

  let body = `Estimado/a ${order.clientName},%0D%0A%0D%0A`;
  
  if (isQuote) {
    body += `Le enviamos la cotización solicitada:%0D%0A%0D%0A`;
  } else {
    body += `Le confirmamos que su pedido ha sido registrado exitosamente:%0D%0A%0D%0A`;
  }
  
  body += `Folio: ${order.id.slice(0, 8).toUpperCase()}%0D%0A`;
  body += `Fecha: ${format(new Date(order.createdAt), "dd/MM/yyyy")}%0D%0A`;
  
  if (!isQuote) {
    body += `Fecha de entrega: ${deliveryDate}%0D%0A`;
  }
  
  body += `%0D%0AProductos:%0D%0A${itemsList}%0D%0A%0D%0A`;
  body += `Total: $${order.total.toFixed(2)}%0D%0A`;
  
  if (!isQuote && order.deposit > 0) {
    body += `Abono: $${order.deposit.toFixed(2)}%0D%0A`;
    body += `Saldo pendiente: $${order.balance.toFixed(2)}%0D%0A`;
  }
  
  body += `%0D%0A¡Gracias por su preferencia!%0D%0A`;
  body += `${settings.companyName}%0D%0A`;
  if (settings.companyPhone) body += `Tel: ${settings.companyPhone}%0D%0A`;

  const mailtoLink = `mailto:${clientEmail}?subject=${encodeURIComponent(subject)}&body=${body}`;
  window.open(mailtoLink, '_blank');
}
