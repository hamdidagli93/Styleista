import { useEffect, useState } from "react";
import { getProducts } from "../services/productService";
import { addToCart } from "../services/cartService";
import { getFavoriteIds } from "../services/favoriteService";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import VideoHero from "../components/VideoHero";
import HeartButton from "../components/HeartButton";

// Tip Tanımları
interface ProductWithVariant {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  categoryName: string;
  coverImage: string | null;
  defaultVariantId: string | null;
}

export default function HomePage() {
  const [products, setProducts] = useState<ProductWithVariant[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    loadProducts();
    if (isAuthenticated) {
      loadFavorites();
    }
  }, [isAuthenticated]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const result: any = await getProducts();

      if (Array.isArray(result)) {
        setProducts(result);
      } 
      else if (result && Array.isArray(result.data)) {
        setProducts(result.data);
      }
      else if (result && result.success && Array.isArray(result.data)) {
        setProducts(result.data);
      }
      else {
        setProducts([]);
      }
    } catch (err) {
      console.error("Ürün yükleme hatası:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    try {
      const res = await getFavoriteIds();
      if (res.success) {
        setFavoriteIds(res.data);
      }
    } catch (err) {
      console.error("Favori yükleme hatası:", err);
    }
  };

  const handleQuickAdd = async (e: React.MouseEvent, product: ProductWithVariant) => {
    e.preventDefault(); // Link'e tıklamayı engelle
    e.stopPropagation(); 

    if (!isAuthenticated) {
      if(confirm("Sepete eklemek için giriş yapmalısınız. Giriş sayfasına gidilsin mi?")) {
        navigate("/login");
      }
      return;
    }

    if (!product.defaultVariantId) {
      alert("Stok/Varyant bilgisi eksik. Detay sayfasına gidin.");
      return;
    }

    try {
      const res = await addToCart(product.defaultVariantId, 1);
      if (res) alert("✅ Sepete eklendi!"); 
    } catch (err) {
      console.error(err);
      alert("Hata oluştu.");
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      
      {/* VİDEO */}
      <VideoHero />

      {/* ÜRÜN LİSTESİ */}
      <div id="products-section" className="max-w-7xl mx-auto p-4 md:p-8 pt-10 md:pt-20">
        <h2 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">Yeni Gelenler</h2>

        {loading ? (
          <div className="text-center py-20">Yükleniyor...</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-8 md:gap-y-16">
            {products.length === 0 ? (
              <div className="col-span-4 text-center text-gray-500 py-10">Ürün bulunamadı.</div>
            ) : (
              products.map(product => (
                <Link 
                  key={product.id} 
                  to={`/products/${product.id}`} // Link düzeltildi (çoğul)
                  className="group block"
                >
                  <div className="relative h-[260px] md:h-[550px] mb-3 overflow-hidden rounded-xl bg-gray-200">
                    {product.coverImage ? (
                        <img 
                            src={product.coverImage} 
                            alt={product.name} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center text-gray-400">Resim Yok</div>
                    )}
                    
                    {/* Favori Butonu */}
                    <div className="absolute top-3 right-3">
                      <HeartButton 
                        productId={product.id} 
                        initialFavorite={favoriteIds.includes(product.id)}
                      />
                    </div>
                    
                    <button 
                      onClick={(e) => handleQuickAdd(e, product)}
                      className="hidden md:block absolute bottom-4 left-4 right-4 bg-white text-black py-3 rounded-xl font-bold opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all hover:bg-black hover:text-white"
                    >
                      Hızlı Ekle
                    </button>
                  </div>

                  <div className="px-1">
                    <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{product.name}</h3>
                    <p className="text-sm text-gray-500">{product.categoryName}</p>
                    <p className="text-lg font-black text-gray-900 mt-1">{product.price} ₺</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}