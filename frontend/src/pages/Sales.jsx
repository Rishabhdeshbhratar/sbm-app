import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getSales } from '../services/api';
import { toast } from 'react-toastify';
import { FiPlus, FiEye } from 'react-icons/fi';
import { format } from 'date-fns';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      const response = await getSales();
      setSales(response.data.sales);
    } catch (error) {
      toast.error('Error fetching sales');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Sales / Invoices</h2>
        <Link
          to="/sales/create"
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          <FiPlus /> Create New Sale
        </Link>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice #</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sales Person</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sales.map((sale) => (
              <tr key={sale.sale_id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap font-medium text-primary-600">
                  {sale.invoice_number}
                </td>
                <td className="px-6 py-4">{sale.customer_name}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {format(new Date(sale.sale_date), 'dd MMM yyyy')}
                </td>
                <td className="px-6 py-4">{sale.sales_person}</td>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                  ₹{sale.total_amount.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap capitalize">
                  {sale.payment_method}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    sale.payment_status === 'paid' 
                      ? 'bg-green-100 text-green-800' 
                      : sale.payment_status === 'partial'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {sale.payment_status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <Link
                    to={`/sales/${sale.sale_id}`}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded inline-flex items-center gap-1"
                  >
                    <FiEye /> View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Sales;