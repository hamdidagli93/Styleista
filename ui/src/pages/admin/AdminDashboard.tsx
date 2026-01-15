export default function AdminDashboard() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Hoş Geldin Patron 😎</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Özet Kartları (Şimdilik statik) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
          <p className="text-gray-500">Toplam Satış</p>
          <p className="text-2xl font-bold">12.450 ₺</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
          <p className="text-gray-500">Yeni Siparişler</p>
          <p className="text-2xl font-bold">5 Adet</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-purple-500">
          <p className="text-gray-500">Toplam Ürün</p>
          <p className="text-2xl font-bold">9 Adet</p>
        </div>
      </div>
    </div>
  );
}