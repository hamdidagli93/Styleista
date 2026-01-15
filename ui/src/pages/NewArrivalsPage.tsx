import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../services/productService";

interface Product {
  id: string;
  name: string;
  price: number;
  categoryName: string;
  coverImage: string | null;
  createdDate: string;
}

export default function NewArrivalsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const result: any = await getProducts();
      let allProducts: Product[] = [];
      
      if (Array.isArray(result)) {
        allProducts = result;
      } else if (result?.data) {
        allProducts = result.data;
      }

      // CreatedDate'e göre sırala (en yeni önce) ve ilk 20'yi al
      const sorted = allProducts
        .sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime())
        .slice(0, 20);

      setProducts(sorted);
    } catch (err) {
      console.error("Ürün yükleme hatası:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-black transition">Ana Sayfa</Link>
            <span>/</span>
            <span className="text-black font-medium">Yeni Gelenler</span>
          </div>
        </div>
      </div>

      {/* Başlık */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <h1 className="text-4xl font-extralight tracking-[0.2em] text-black uppercase">
            YENİ GELENLER
          </h1>
          <p className="text-gray-500 mt-2">En yeni ürünlerimizi keşfedin</p>
        </div>
      </div>

      {/* Ürün Grid */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {loading ? (
          <div className="text-center py-20">Yükleniyor...</div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            Henüz yeni ürün bulunmuyor.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-8 md:gap-y-16">
            {products.map(product => (
              <Link 
                key={product.id} 
                to={`/products/${product.id}`}
                className="group block"
              >
                <div className="relative h-[260px] md:h-[400px] mb-3 overflow-hidden rounded-xl bg-gray-200">
                  {product.coverImage ? (
                    <img 
                      src={product.coverImage} 
                      alt={product.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">Resim Yok</div>
                  )}
                  
                  {/* YENİ Badge */}
                  <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                    YENİ
                  </span>
                </div>

                <div className="px-1">
                  <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{product.name}</h3>
                  <p className="text-sm text-gray-500">{product.categoryName}</p>
                  <p className="text-lg font-black text-gray-900 mt-1">{product.price} ₺</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}