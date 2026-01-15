import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyFavorites, removeFromFavorites, type Favorite } from "../services/favoriteService";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const res = await getMyFavorites();
      if (res.success) {
        setFavorites(res.data);
      }
    } catch (err) {
      console.error("Favori yükleme hatası:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (productId: string) => {
    try {
      const res = await removeFromFavorites(productId);
      if (res.success) {
        setFavorites(prev => prev.filter(f => f.productId !== productId));
      }
    } catch (err) {
      console.error("Favori silme hatası:", err);
    }
  };

  if (loading) return <div className="text-center py-20">Yükleniyor...</div>;

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-black transition">Ana Sayfa</Link>
            <span>/</span>
            <span className="text-black font-medium">Favorilerim</span>
          </div>
        </div>
      </div>

      {/* Başlık */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <h1 className="text-4xl font-extralight tracking-[0.2em] text-black uppercase">
            FAVORİLERİM
          </h1>
          <p className="text-gray-500 mt-2">{favorites.length} ürün</p>
        </div>
      </div>

      {/* İçerik */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {favorites.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-16 w-16 mx-auto text-gray-300 mb-4" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={1} 
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
              />
            </svg>
            <p className="text-gray-500 mb-4">Henüz favori ürününüz yok.</p>
            <Link 
              to="/" 
              className="inline-block bg-black text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition"
            >
              Alışverişe Başla
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-8 md:gap-y-16">
            {favorites.map((item) => (
              <div key={item.id} className="group relative">
                <Link to={`/products/${item.productId}`} className="block">
                  <div className="relative h-[260px] md:h-[400px] mb-3 overflow-hidden rounded-xl bg-gray-200">
                    {item.coverImage ? (
                      <img 
                        src={item.coverImage} 
                        alt={item.productName} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-400">
                        Resim Yok
                      </div>
                    )}
                  </div>
                  <div className="px-1">
                    <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{item.productName}</h3>
                    <p className="text-sm text-gray-500">{item.categoryName}</p>
                    <p className="text-lg font-black text-gray-900 mt-1">{item.price} ₺</p>
                  </div>
                </Link>

                {/* Favoriden Çıkar Butonu */}
                <button
                  onClick={() => handleRemove(item.productId)}
                  className="absolute top-3 right-3 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                  title="Favorilerden Çıkar"
                >
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-5 w-5" 
                    fill="currentColor" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}