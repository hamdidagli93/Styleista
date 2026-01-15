import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyOrders, type Order } from "../services/orderService";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const res = await getMyOrders();
      if (res.success) setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      Pending: "Beklemede",
      Approved: "Onaylandı",
      Shipped: "Kargoda",
      Delivered: "Teslim Edildi",
      Cancelled: "İptal Edildi"
    };
    return map[status] || status;
  };

  const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
      Pending: "bg-yellow-100 text-yellow-800",
      Approved: "bg-blue-100 text-blue-800",
      Shipped: "bg-purple-100 text-purple-800",
      Delivered: "bg-green-100 text-green-800",
      Cancelled: "bg-red-100 text-red-800"
    };
    return map[status] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
          <Link to="/" className="hover:text-black transition">Ana Sayfa</Link>
          <span>/</span>
          <span className="text-black font-medium">Siparişlerim</span>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Siparişlerim</h1>

        {loading ? (
          <div className="text-center py-20">Yükleniyor...</div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <p className="text-gray-500 mb-4">Henüz siparişiniz bulunmuyor.</p>
            <Link to="/" className="text-black font-bold hover:underline">
              Alışverişe Başla →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="font-bold text-lg">#{order.orderCode}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(order.createdDate).toLocaleDateString("tr-TR", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric"
                      })}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                    {getStatusText(order.status)}
                  </span>
                </div>

                <div className="border-t pt-4">
                  {order.orderItems?.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm py-1">
                      <span className="text-gray-600">
                        {item.productName} ({item.color} / {item.size}) x{item.quantity}
                      </span>
                      <span className="font-medium">{item.price * item.quantity} ₺</span>
                    </div>
                  ))}
                </div>

                <div className="border-t mt-4 pt-4 flex justify-between">
                  <span className="font-bold">Toplam</span>
                  <span className="font-bold text-lg">{order.totalAmount} ₺</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}