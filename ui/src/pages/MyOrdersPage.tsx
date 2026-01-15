import { useEffect, useState } from "react";
import { getMyOrders, type Order } from "../services/orderService";
import { useNavigate } from "react-router-dom";

// DİKKAT: "export default" ibaresi burada olmak zorunda!
export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const result = await getMyOrders();
        if (result.success) {
          setOrders(result.data);
        }
      } catch (err) {
        console.error("Siparişler yüklenemedi", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  // Tarih Formatlayıcı
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("tr-TR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Durum Rozeti (Badge)
  const getStatusBadge = (status: string) => {
    switch (status) {
      // Backend Enum değerlerine göre (Pending = 1, Approved = 2 vs. ama JSON'da string gelebilir veya sayı)
      // Eğer backend sayı dönüyorsa case 1:, string dönüyorsa case "Pending":
      case "Pending": 
      case "1":
          return <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold">Hazırlanıyor</span>;
      case "Shipped": 
      case "3":
          return <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold">Kargoda</span>;
      case "Delivered": 
      case "4":
          return <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold">Teslim Edildi</span>;
      case "Cancelled": 
      case "5":
          return <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-bold">İptal Edildi</span>;
      default: 
          return <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-xs font-bold">İşleme Alındı</span>;
    }
  };

  if (loading) return <div className="text-center p-20 text-gray-500 font-medium">Siparişler yükleniyor...</div>;

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-gray-900">Sipariş Geçmişim</h1>

        {orders.length === 0 ? (
          <div className="text-center p-16 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="text-4xl mb-4">📦</div>
            <p className="text-gray-500 mb-6 text-lg">Henüz hiç siparişiniz yok.</p>
            <button onClick={() => navigate("/")} className="bg-black text-white px-8 py-3 rounded-full hover:bg-gray-800 transition font-bold">
              Alışverişe Başla
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
                
                {/* Kart Başlığı */}
                <div className="bg-gray-50 p-4 flex flex-wrap justify-between items-center border-b border-gray-200 text-sm">
                  <div className="flex gap-8">
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Sipariş Tarihi</p>
                      <p className="font-bold text-gray-800">{formatDate(order.createdDate)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Toplam Tutar</p>
                      <p className="font-bold text-gray-800">{order.totalAmount} ₺</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end mt-2 sm:mt-0">
                    <p className="text-gray-400 text-xs mb-1">Sipariş No: #{order.orderCode}</p>
                    {getStatusBadge(order.status.toString())}
                  </div>
                </div>

                {/* Kart İçeriği */}
                <div className="p-4">
                  {order.orderItems?.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-4 border-b last:border-0 border-gray-100">
                      <div className="flex items-center gap-4">
                         {/* Ürün ikonu veya resmi eklenebilir */}
                         <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-xl">👕</div>
                         <div>
                            <p className="font-bold text-gray-800">{item.productName}</p>
                            <p className="text-sm text-gray-500">
                               {item.quantity} adet x {item.price} ₺
                            </p>
                         </div>
                      </div>
                      <div className="font-bold text-gray-900 text-lg">
                        {item.price * item.quantity} ₺
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}