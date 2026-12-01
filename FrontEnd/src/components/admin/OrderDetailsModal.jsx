import React from "react";

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const OrderDetailsModal = ({ order, isOpen, onClose }) => {
  if (!isOpen || !order) return null;

  const orderDate = new Date(order.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const orderTime = new Date(order.createdAt).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handlePrintInvoice = () => {
    const shipping = order.shippingAddress || {};
    const cityLine = [shipping.city, shipping.state, shipping.zipCode || shipping.postalCode]
      .filter(Boolean)
      .join(", ");

    const itemRows = (order.orderItems || [])
      .map((item) => {
        const name = escapeHtml(item.product?.name || item.name || "Product");
        const qty = Number(item.qty || 1);
        const unitPrice = Number(item.price || 0);
        const lineTotal = unitPrice * qty;
        return `
          <tr>
            <td>${name}</td>
            <td class="num">${qty}</td>
            <td class="num">$${unitPrice.toFixed(2)}</td>
            <td class="num">$${lineTotal.toFixed(2)}</td>
          </tr>
        `;
      })
      .join("");

    const paidDate = order.paidAt
      ? new Date(order.paidAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : null;

    const totalAmount = Number(order.totalPrice || 0).toFixed(2);
    const invoiceHtml = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Furnico Invoice - ${escapeHtml(order._id)}</title>
    <style>
      @page { size: auto; margin: 16mm; }
      * { box-sizing: border-box; }
      body {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        color: #111827;
        margin: 0;
        padding: 24px;
        line-height: 1.5;
      }
      .header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        border-bottom: 2px solid #111111;
        padding-bottom: 16px;
        margin-bottom: 24px;
      }
      .brand { font-size: 26px; font-weight: 700; letter-spacing: 0.08em; margin: 0; }
      .tagline { font-size: 12px; color: #6b7280; margin: 4px 0 0; }
      .invoice-meta { text-align: right; }
      .invoice-title { font-size: 22px; font-weight: 700; color: #1d4ed8; margin: 0 0 6px; letter-spacing: 0.04em; }
      .meta-line { font-size: 12px; color: #374151; margin: 2px 0; }
      .grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
        margin-bottom: 24px;
      }
      .card {
        background: #f9fafb;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: 14px 16px;
      }
      .card h3 {
        margin: 0 0 8px;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #6b7280;
      }
      .card p { margin: 2px 0; font-size: 13px; color: #1f2937; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
      th {
        text-align: left;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #6b7280;
        border-bottom: 2px solid #e5e7eb;
        padding: 10px 8px;
      }
      td {
        padding: 12px 8px;
        border-bottom: 1px solid #e5e7eb;
        font-size: 13px;
      }
      th.num, td.num { text-align: right; }
      .summary {
        margin-left: auto;
        width: 280px;
        background: #f9fafb;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: 14px 16px;
      }
      .summary-row {
        display: flex;
        justify-content: space-between;
        font-size: 13px;
        margin-bottom: 6px;
      }
      .summary-total {
        display: flex;
        justify-content: space-between;
        font-size: 16px;
        font-weight: 700;
        border-top: 1px solid #d1d5db;
        padding-top: 8px;
        margin-top: 8px;
        color: #1d4ed8;
      }
      .status-paid { color: #15803d; font-weight: 600; }
      .status-pending { color: #b91c1c; font-weight: 600; }
      .footer {
        margin-top: 36px;
        padding-top: 14px;
        border-top: 1px solid #e5e7eb;
        font-size: 12px;
        color: #6b7280;
        text-align: center;
      }
    </style>
  </head>
  <body>
    <div class="header">
      <div>
        <h1 class="brand">FURNICO</h1>
        <p class="tagline">Crafting Comfort for You</p>
      </div>
      <div class="invoice-meta">
        <p class="invoice-title">INVOICE</p>
        <p class="meta-line"><strong>Order ID:</strong> ${escapeHtml(order._id)}</p>
        <p class="meta-line"><strong>Date:</strong> ${escapeHtml(orderDate)} (${escapeHtml(orderTime)})</p>
        <p class="meta-line"><strong>Status:</strong> ${escapeHtml(order.status || "Pending")}</p>
      </div>
    </div>

    <div class="grid">
      <div class="card">
        <h3>Bill To</h3>
        <p><strong>${escapeHtml(order.user?.name || "N/A")}</strong></p>
        <p>${escapeHtml(order.user?.email || "N/A")}</p>
      </div>
      <div class="card">
        <h3>Ship To</h3>
        ${
          order.shippingAddress
            ? `
              <p><strong>${escapeHtml(shipping.fullName || order.user?.name || "")}</strong></p>
              ${shipping.address ? `<p>${escapeHtml(shipping.address)}</p>` : ""}
              ${cityLine ? `<p>${escapeHtml(cityLine)}</p>` : ""}
              ${shipping.country ? `<p>${escapeHtml(shipping.country)}</p>` : ""}
              ${shipping.phone ? `<p>Phone: ${escapeHtml(shipping.phone)}</p>` : ""}
            `
            : `<p>N/A</p>`
        }
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th class="num">Qty</th>
          <th class="num">Unit Price</th>
          <th class="num">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows || '<tr><td colspan="4">No items</td></tr>'}
      </tbody>
    </table>

    <div class="summary">
      <div class="summary-row">
        <span>Subtotal</span>
        <span>$${totalAmount}</span>
      </div>
      <div class="summary-row">
        <span>Payment Status</span>
        <span class="${order.isPaid ? "status-paid" : "status-pending"}">
          ${order.isPaid ? "Paid" : "Pending"}
        </span>
      </div>
      ${
        paidDate
          ? `<div class="summary-row"><span>Paid On</span><span>${escapeHtml(paidDate)}</span></div>`
          : ""
      }
      <div class="summary-total">
        <span>Total</span>
        <span>$${totalAmount}</span>
      </div>
    </div>

    <div class="footer">
      Thank you for shopping with Furnico.
    </div>
  </body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      iframe.remove();
      return;
    }

    doc.open();
    doc.write(invoiceHtml);
    doc.close();

    const cleanup = () => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    };

    iframe.contentWindow.onafterprint = cleanup;
    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(cleanup, 1000);
    }, 100);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Order Details</h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-blue-800 p-2 rounded-full transition"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Order Info */}
          <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
            <div>
              <p className="text-xs text-gray-600 uppercase">Order ID</p>
              <p className="text-lg font-semibold text-gray-800">{order._id}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600 uppercase">Status</p>
              <p
                className={`text-lg font-semibold ${
                  order.status === "Delivered"
                    ? "text-green-600"
                    : order.status === "Shipped"
                    ? "text-purple-600"
                    : order.status === "Processing"
                    ? "text-blue-600"
                    : "text-yellow-600"
                }`}
              >
                {order.status}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-600 uppercase">Order Date</p>
              <p className="text-sm text-gray-800">{orderDate}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600 uppercase">Order Time</p>
              <p className="text-sm text-gray-800">{orderTime}</p>
            </div>
          </div>

          {/* Customer Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-3">Customer Information</h3>
            <div className="space-y-2">
              <p className="text-sm">
                <span className="text-gray-600">Name:</span> {order.user?.name || "N/A"}
              </p>
              <p className="text-sm">
                <span className="text-gray-600">Email:</span> {order.user?.email || "N/A"}
              </p>
            </div>
          </div>

          {/* Shipping Address */}
          {order.shippingAddress && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-3">Shipping Address</h3>
              <div className="text-sm space-y-1 text-gray-700">
                <p>{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.address}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                <p>{order.shippingAddress.country}</p>
                {order.shippingAddress.phone && <p>Phone: {order.shippingAddress.phone}</p>}
              </div>
            </div>
          )}

          {/* Order Items */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-3">Order Items</h3>
            <div className="space-y-3">
              {order.orderItems?.map((item, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center pb-3 border-b last:border-b-0"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">
                      {item.product?.name || "Product"}
                    </p>
                    <p className="text-xs text-gray-600">
                      Quantity: {item.qty} × ${item.price?.toFixed(2) || "0.00"}
                    </p>
                  </div>
                  <p className="font-semibold text-gray-800">
                    ${((item.price || 0) * (item.qty || 1)).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-700">Subtotal:</span>
                <span className="font-semibold text-gray-800">
                  ${order.totalPrice?.toFixed(2) || "0.00"}
                </span>
              </div>
              <div className="border-t pt-3 flex justify-between">
                <span className="font-semibold text-gray-800">Total Amount:</span>
                <span className="text-xl font-bold text-blue-600">
                  ${order.totalPrice?.toFixed(2) || "0.00"}
                </span>
              </div>
              <div className="pt-3 flex justify-between">
                <span className="text-sm text-gray-600">Payment Status:</span>
                <span
                  className={`text-sm font-semibold ${
                    order.isPaid ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {order.isPaid ? "✓ Paid" : "Pending"}
                </span>
              </div>
              {order.paidAt && (
                <p className="text-xs text-gray-600">
                  Paid on: {new Date(order.paidAt).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-100 px-6 py-4 flex justify-end gap-3">
          <button
            type="button"
            onClick={handlePrintInvoice}
            className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6v-8z"
              />
            </svg>
            Print Invoice
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsModal;
