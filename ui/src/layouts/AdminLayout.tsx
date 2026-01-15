import { Outlet, Link } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-gray-100 font-sans">
      
      {/* SOL MENÜ (SIDEBAR) */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col shadow-xl">
        <div className="p-6 text-2xl font-bold tracking-widest border-b border-gray-700">
          ADMIN
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/admin" className="block px-4 py-3 rounded hover:bg-gray-800 transition">
            📊 Dashboard
          </Link>
          <Link to="/admin/products" className="block px-4 py-3 rounded hover:bg-gray-800 transition">
            👗 Ürün Yönetimi
          </Link>
          <Link to="/admin/orders" className="block px-4 py-3 rounded hover:bg-gray-800 transition">
            📦 Siparişler
          </Link>
          <Link to="/admin/comments" className="block px-4 py-3 rounded hover:bg-gray-800 transition">
            💬 Yorumlar
          </Link>

          <Link to="/admin/categories" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-700 hover:text-white">
            📂 Kategoriler
          </Link>
          <Link to="/admin/colors" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-700 hover:text-white">🎨 Renkler</Link>
          <Link to="/admin/sizes" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-700 hover:text-white">📏 Bedenler</Link>
          <Link to="/admin/coupons" className="block px-4 py-3 rounded hover:bg-gray-800 transition">
            🎟️ Kuponlar
          </Link>
        </nav>

        <div className="p-4 border-t border-gray-700">
          <Link to="/" className="block px-4 py-2 text-sm text-gray-400 hover:text-white">
            ← Mağazaya Dön
          </Link>
        </div>
      </aside>

      {/* SAĞ TARAF (İÇERİK ALANI) */}
      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>

    </div>
  );
}