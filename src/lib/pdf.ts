import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Order, AppSettings } from '../types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function generateReceipt(order: Order, settings: AppSettings): jsPDF {
  const doc = new jsPDF();
  const isQuote = order.type === 'quote';
  const title = isQuote ? 'COTIZACIÓN' : 'RECIBO DE PEDIDO';
  
  // Header background
  doc.setFillColor(139, 115, 85); // sand-600
  doc.rect(0, 0, 210, 45, 'F');
  
  // Company name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(settings.companyName || 'El Rey Zapoteco', 15, 20);
  
  // Document type
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(title, 15, 30);
  
  // Folio
  doc.setFontSize(10);
  doc.text(`Folio: ${order.id.slice(0, 8).toUpperCase()}`, 15, 38);
  
  // Date on right
  doc.setFontSize(10);
  const dateText = format(new Date(order.createdAt), "dd 'de' MMMM 'de' yyyy", { locale: es });
  doc.text(dateText, 195, 20, { align: 'right' });
  
  if (settings.companyPhone) {
    doc.text(`Tel: ${settings.companyPhone}`, 195, 28, { align: 'right' });
  }
  if (settings.companyEmail) {
    doc.text(settings.companyEmail, 195, 36, { align: 'right' });
  }

  // Client info
  doc.setTextColor(61, 50, 38); // sand-900
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('DATOS DEL CLIENTE', 15, 55);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Cliente: ${order.clientName}`, 15, 63);
  
  // Delivery date
  if (order.deliveryDate) {
    const deliveryText = format(new Date(order.deliveryDate + 'T12:00:00'), "dd 'de' MMMM 'de' yyyy", { locale: es });
    doc.text(`Fecha de entrega: ${deliveryText}`, 15, 71);
  }

  // Items table
  const tableData = order.items.map(item => [
    item.productName,
    item.category,
    item.presentation,
    item.quantity.toString(),
    `$${item.unitPrice.toFixed(2)}`,
    `$${item.total.toFixed(2)}`,
  ]);

  autoTable(doc, {
    head: [['Producto', 'Categoría', 'Presentación', 'Cant.', 'P. Unit.', 'Total']],
    body: tableData,
    startY: 80,
    styles: {
      fontSize: 9,
      cellPadding: 3,
      textColor: [61, 50, 38],
    },
    headStyles: {
      fillColor: [139, 115, 85],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [243, 239, 232],
    },
    theme: 'grid',
  });

  // Totals
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  const totalsX = 140;
  doc.text('Subtotal:', totalsX, finalY);
  doc.text(`$${order.subtotal.toFixed(2)}`, 195, finalY, { align: 'right' });
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('TOTAL:', totalsX, finalY + 8);
  doc.text(`$${order.total.toFixed(2)}`, 195, finalY + 8, { align: 'right' });
  
  if (!isQuote && order.deposit > 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Abono:', totalsX, finalY + 16);
    doc.text(`$${order.deposit.toFixed(2)}`, 195, finalY + 16, { align: 'right' });
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(184, 92, 92);
    doc.text('Saldo pendiente:', totalsX, finalY + 24);
    doc.text(`$${order.balance.toFixed(2)}`, 195, finalY + 24, { align: 'right' });
  }

  // Notes
  if (order.notes) {
    doc.setTextColor(61, 50, 38);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    const notesY = finalY + (order.deposit > 0 ? 36 : 20);
    doc.text('Notas:', 15, notesY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const splitNotes = doc.splitTextToSize(order.notes, 180);
    doc.text(splitNotes, 15, notesY + 7);
  }

  // Invoice status
  if (!isQuote) {
    doc.setFontSize(8);
    doc.setTextColor(139, 115, 85);
    doc.text(
      order.invoiced ? '✓ Facturado en el sistema' : '✗ Pendiente de facturar',
      15,
      285
    );
  }

  // Footer
  doc.setFillColor(139, 115, 85);
  doc.rect(0, 287, 210, 10, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text(`${settings.companyName} • ${settings.companyAddress}`, 105, 293, { align: 'center' });

  return doc;
}

export function downloadPDF(order: Order, settings: AppSettings): void {
  const doc = generateReceipt(order, settings);
  const prefix = order.type === 'quote' ? 'COT' : 'PED';
  doc.save(`${prefix}_${order.id.slice(0, 8)}_${order.clientName.replace(/\s/g, '_')}.pdf`);
}

export function printPDF(order: Order, settings: AppSettings): void {
  const doc = generateReceipt(order, settings);
  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);
  const printWindow = window.open(url);
  if (printWindow) {
    printWindow.onload = () => {
      printWindow.print();
    };
  }
}
