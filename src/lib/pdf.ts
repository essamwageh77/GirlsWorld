import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Order } from '../types';

export const generateReceiptPDF = (order: Order) => {
  const doc = new jsPDF();
  
  // Set Colors
  const brandPrimary = '#8D3A5F';
  const brandDark = '#4A1D1F';

  // Header
  doc.setFillColor(255, 228, 230); // light pink
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(brandPrimary);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('GIRLS WORLD', 105, 25, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setTextColor(brandDark);
  doc.text('PREMIUM ACCESSORIES CRM', 105, 32, { align: 'center' });

  // Order Info
  doc.setFontSize(12);
  doc.text(`Receipt #: ${order.id.toUpperCase()}`, 20, 55);
  doc.text(`Date: ${new Date(order.date).toLocaleDateString()}`, 20, 62);
  
  doc.text('Customer Details:', 140, 55);
  doc.setFont('helvetica', 'normal');
  doc.text(order.customerName, 140, 62);
  doc.text(order.customerPhone, 140, 69);

  // Table
  const tableData = order.items.map(item => [
    item.name,
    item.quantity.toString(),
    `$${item.price.toFixed(2)}`,
    `$${(item.quantity * item.price).toFixed(2)}`
  ]);

  autoTable(doc, {
    startY: 80,
    head: [['Item Name', 'Qty', 'Unit Price', 'Subtotal']],
    body: tableData,
    headStyles: { fillColor: brandPrimary, textColor: 255 },
    alternateRowStyles: { fillColor: [255, 245, 247] },
    margin: { left: 20, right: 20 }
  });

  // Total
  const finalY = (doc as any).lastAutoTable.finalY || 150;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(brandPrimary);
  doc.text(`Total Amount: $${order.totalAmount.toFixed(2)}`, 140, finalY + 20);

  // Footer
  doc.setFontSize(10);
  doc.setTextColor(150);
  doc.text('Thank you for shopping with Girls World! ✨', 105, 280, { align: 'center' });
  doc.text('Contact us: girls-world.com', 105, 285, { align: 'center' });

  // Save
  doc.save(`Receipt_${order.customerName.replace(/\s+/g, '_')}_${order.id.slice(0, 6)}.pdf`);
};
