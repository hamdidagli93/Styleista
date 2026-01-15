import { useEffect, useState } from "react";
import { getAllOrdersAdmin, updateOrderStatus, type Order } from "../../services/orderService";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const result = await getAllOrdersAdmin();
      if (result.success) setOrders(result.data);
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  };

  useEffect(() => { loadOrders(); }, []);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    if(!confirm(`Sipariş durumunu "${newStatus}" olarak değiştirmek istiyor musunuz?`)) return;

    try {
      const res = await updateOrderStatus(orderId, newStatus);
      if (res.success) {
        alert("Durum güncellendi!");
        loadOrders();
        alert(res.message);
      }
    } catch (err) { console.error(err); alert("Hata oluştu."); }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("tr-TR", {
      day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit"
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending": return "bg-yellow-100 text-yellow-800";
      case "Shipped": return "bg-blue-100 text-blue-800";
      case "Delivered": return "bg-green-100 text-green-800";
      case "Cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Sipariş Yönetimi</h1>

      {loading ? (
        <div className="text-center p-10">Yükleniyor...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-sm text-gray-500 border-b bg-gray-50">
                <th className="p-4 font-medium">Sipariş No</th>
                <th className="p-4 font-medium">Tarih</th>
                <th className="p-4 font-medium">Tutar</th>
                <th className="p-4 font-medium">Durum</th>
                <th className="p-4 font-medium">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition">
                  <td className="p-4 font-bold text-gray-900">#{order.orderCode}</td>
                  <td className="p-4 text-sm">{formatDate(order.createdDate)}</td>
                  <td className="p-4 font-bold text-gray-900">{order.totalAmount} ₺</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status.toString())}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="p-4">
                    {/* Durum Değiştirme Butonları */}
                    <select 
                        className="border border-gray-300 rounded p-1 text-sm bg-white cursor-pointer hover:border-blue-500"
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        value=""
                    >
                        <option value="" disabled>Durum Değiştir...</option>
                        <option value="Approved">Onayla</option>
                        <option value="Shipped">Kargoya Ver</option>
                        <option value="Delivered">Teslim Edildi</option>
                        <option value="Cancelled">İptal Et</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}