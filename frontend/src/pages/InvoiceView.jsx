import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { getSale } from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { FiPrinter, FiDownload } from 'react-icons/fi';

const InvoiceView = () => {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef();

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      const response = await getSale(id);
      setInvoice(response.data);
    } catch (error) {
      toast.error('Error fetching invoice');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  if (!invoice) {
    return <div className="text-center text-red-600">Invoice not found</div>;
  }

  const { sale, items } = invoice;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Action Buttons */}
      <div className="flex gap-4 mb-6 print:hidden">
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          <FiPrinter /> Print Invoice
        </button>
      </div>

      {/* Invoice */}
      <div ref={printRef} className="bg-white rounded-lg shadow-lg p-8">
        {/* Header */}
        <div className="border-b-2 border-primary-600 pb-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-primary-600">INVOICE</h1>
              <p className="text-gray-600 mt-2">Your Company Name</p>
              <p className="text-sm text-gray-600">123 Business Street</p>
              <p className="text-sm text-gray-600">City, State - 123456</p>
              <p className="text-sm text-gray-600">Phone: (123) 456-7890</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-800">{sale.invoice_number}</p>
              <p className="text-sm text-gray-600 mt-2">
                Date: {format(new Date(sale.sale_date), 'dd MMM yyyy')}
              </p>
              <div className={`inline-block mt-2 px-3 py-1 rounded-full text-sm ${
                sale.payment_status === 'paid' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {sale.payment_status.toUpperCase()}
              </div>
            </div>
          </div>
        </div>

        {/* Bill To */}
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-gray-600 mb-2">BILL TO:</h3>
          <p className="font-semibold text-gray-800">{sale.customer_name}</p>
          {sale.address && <p className="text-sm text-gray-600">{sale.address}</p>}
          {sale.city && <p className="text-sm text-gray-600">{sale.city}, {sale.state} - {sale.pincode}</p>}
          {sale.phone && <p className="text-sm text-gray-600">Phone: {sale.phone}</p>}
          {sale.email && <p className="text-sm text-gray-600">Email: {sale.email}</p>}
          {sale.gst_number && <p className="text-sm text-gray-600">GST: {sale.gst_number}</p>}
        </div>

        {/* Items Table */}
        <table className="w-full mb-8">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">#</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Product</th>
              <th className="px-4 py-3 text-right text-sm font-semibold">Qty</th>
              <th className="px-4 py-3 text-right text-sm font-semibold">Price</th>
              <th className="px-4 py-3 text-right text-sm font-semibold">Tax</th>
              <th className="px-4 py-3 text-right text-sm font-semibold">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {items.map((item, index) => (
              <tr key={item.sale_item_id}>
                <td className="px-4 py-3">{index + 1}</td>
                <td className="px-4 py-3">
                  <div className="font-medium">{item.product_name}</div>
                  {item.sku && <div className="text-xs text-gray-500">SKU: {item.sku}</div>}
                </td>
                <td className="px-4 py-3 text-right">{item.quantity}</td>
                <td className="px-4 py-3 text-right">₹{item.unit_price.toFixed(2)}</td>
                <td className="px-4 py-3 text-right">{item.tax_rate}%</td>
                <td className="px-4 py-3 text-right font-semibold">₹{item.total_price.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end mb-8">
          <div className="w-64">
            <div className="flex justify-between py-2 border-t">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-semibold">₹{sale.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Tax:</span>
              <span className="font-semibold">₹{sale.tax_amount.toFixed(2)}</span>
            </div>
            {sale.discount_amount > 0 && (
              <div className="flex justify-between py-2">
                <span className="text-gray-600">Discount:</span>
                <span className="font-semibold text-red-600">-₹{sale.discount_amount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between py-3 border-t-2 border-gray-300">
              <span className="text-lg font-bold">Total:</span>
              <span className="text-lg font-bold text-primary-600">₹{sale.total_amount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t pt-6">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <h4 className="text-sm font-semibold mb-2">Payment Method:</h4>
              <p className="text-sm text-gray-600 capitalize">{sale.payment_method}</p>
            </div>
            {sale.notes && (
              <div>
                <h4 className="text-sm font-semibold mb-2">Notes:</h4>
                <p className="text-sm text-gray-600">{sale.notes}</p>
              </div>
            )}
          </div>
          <div className="mt-8 text-center text-sm text-gray-600">
            <p>Thank you for your business!</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceView;