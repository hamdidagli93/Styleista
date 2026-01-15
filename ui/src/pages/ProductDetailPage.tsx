import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProductDetail } from "../services/productService";
import type { ProductDetail } from "../services/productService";
import { addToCart } from "../services/cartService";
import { isFavorite as checkFavorite } from "../services/favoriteService";
import { useAuth } from "../context/AuthContext";
import HeartButton from "../components/HeartButton";
import ProductReviews from "../components/ProductReviews";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [isFav, setIsFav] = useState(false);

  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");

  useEffect(() => {
    if (id) {
      loadData(id);
      if (isAuthenticated) {
        checkIsFavorite(id);
      }
    }
  }, [id, isAuthenticated]);

  const loadData = async (productId: string) => {
    try {
      setLoading(true);
      const res = await getProductDetail(productId);
      
      if (res && res.id) {
         setProduct(res);
      } else if (res && res.data) {
         setProduct(res.data);
      }
    } catch (error) {
      console.error("Ürün detayı çekilemedi:", error);
    } finally {
      setLoading(false);
    }
  };

  const checkIsFavorite = async (productId: string) => {
    try {
      const res = await checkFavorite(productId);
      if (res.success) {
        setIsFav(res.data);
      }
    } catch (err) {
      console.error("Favori kontrol hatası:", err);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      if (confirm("Sepete eklemek için giriş yapmalısınız. Giriş sayfasına gidilsin mi?")) {
        navigate("/login");
      }
      return;
    }

    if (!selectedColor || !selectedSize) {
      alert("Lütfen önce bir RENK ve BEDEN seçiniz.");
      return;
    }

    const targetVariant = product?.variants?.find(
      v => v.colorName === selectedColor && v.sizeName === selectedSize
    );

    if (!targetVariant) {
      alert("Seçilen kombinasyonda stok bulunamadı.");
      return;
    }

    setAdding(true);
    try {
      const res = await addToCart(targetVariant.id, 1);
      if (res && (res.success || res.message === "Success")) {
        alert("✅ Ürün başarıyla sepete eklendi!");
      } else {
        alert("Sepete eklenemedi: " + (res.message || "Bilinmeyen hata"));
      }
    } catch (err) {
      console.error("Sepet hatası:", err);
      alert("Bir hata oluştu.");
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <div className="p-10 text-center">Yükleniyor...</div>;
  if (!product) return <div className="p-10 text-center">Ürün bulunamadı.</div>;

  const mainImage = product.images?.find(img => img.isMain)?.path || product.images?.[0]?.path || "";

  const uniqueColors = Array.from(new Set(product.variants?.map(v => v.colorName))).filter(Boolean);
  const uniqueSizes = Array.from(new Set(product.variants?.map(v => v.sizeName))).filter(Boolean);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* SOL: Resim Alanı */}
        <div className="bg-gray-50 rounded-xl overflow-hidden flex items-center justify-center p-4 h-[500px]">
          {mainImage ? (
            <img src={mainImage} alt={product.name} className="max-h-full max-w-full object-contain mix-blend-multiply" />
          ) : (
            <div className="text-gray-400">Görsel Yok</div>
          )}
        </div>

        {/* SAĞ: Detay Alanı */}
        <div className="flex flex-col justify-center space-y-6">
          <div>
            <div className="flex items-start justify-between">
              <div>
                <span className="text-gray-500 text-sm uppercase tracking-wider font-bold">{product.categoryName}</span>
                <h1 className="text-4xl font-bold text-gray-900 mt-2">{product.name}</h1>
              </div>
              <HeartButton 
                productId={product.id} 
                initialFavorite={isFav}
                onToggle={(val) => setIsFav(val)}
                showLabel={true}
              />
            </div>
            <p className="text-3xl font-semibold text-gray-900 mt-4">{product.price} ₺</p>
          </div>

          <div className="prose prose-sm text-gray-600">
            <p>{product.description}</p>
          </div>

          {/* Renk Seçimi */}
          {uniqueColors.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-900 mb-2 uppercase">Renk:</h3>
              <div className="flex gap-2">
                {uniqueColors.map((color, index) => (
                  <button 
                    key={index} 
                    onClick={() => setSelectedColor(color as string)}
                    className={`px-4 py-2 border rounded hover:border-black transition ${selectedColor === color ? 'border-black bg-gray-100 ring-1 ring-black' : 'border-gray-300'}`}
                  >
                    {color as string}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Beden Seçimi */}
          {uniqueSizes.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-900 mb-2 uppercase">Beden:</h3>
              <div className="flex gap-2">
                {uniqueSizes.map((size, index) => (
                  <button 
                    key={index}
                    onClick={() => setSelectedSize(size as string)}
                    className={`w-12 h-12 flex items-center justify-center border rounded hover:border-black transition ${selectedSize === size ? 'border-black bg-gray-100 ring-1 ring-black' : 'border-gray-300'}`}
                  >
                    {size as string}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Eylem Butonu */}
          {(!product.variants || product.variants.length === 0) ? (
            <button 
              disabled
              className="w-full py-4 rounded font-bold text-lg text-white shadow-lg bg-gray-400 cursor-not-allowed"
            >
              STOK BİLGİSİ YOK
            </button>
          ) : (
            <button 
              onClick={handleAddToCart}
              disabled={adding}
              className={`w-full py-4 rounded font-bold text-lg text-white shadow-lg transition
                ${adding ? "bg-gray-400 cursor-not-allowed" : "bg-black hover:bg-gray-800"}`}
            >
              {adding ? "EKLENİYOR..." : "SEPETE EKLE"}
            </button>
          )}
          
          {/* Uyarı Mesajları */}
          {(!product.variants || product.variants.length === 0) ? (
            <p className="text-xs text-amber-600 text-center font-medium bg-amber-50 p-2 rounded">
              ⚠️ Bu ürün için renk/beden seçeneği tanımlanmamış.
            </p>
          ) : (
            (uniqueColors.length > 0 || uniqueSizes.length > 0) && 
            (!selectedColor || !selectedSize) && (
              <p className="text-xs text-gray-500 text-center font-medium">
                Sepete eklemek için yukarıdan renk ve beden seçiniz.
              </p>
            )
          )}
        </div>
      </div>

      {/* Ürün Yorumları */}
      <ProductReviews productId={product.id} />
    </div>
  );
}