import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { filterProducts, type ProductFilter } from "../services/productService";
import { getCategories, type Category } from "../services/categoryService";
import { getColors } from "../services/colorService";
import { getSizes } from "../services/sizeService";
import { addToCart } from "../services/cartService";
import { useAuth } from "../context/AuthContext";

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

interface Color {
  id: string;
  name: string;
  hexCode: string;
}

interface Size {
  id: string;
  name: string;
}

export default function ProductsByCategoryPage() {
  const { categoryId } = useParams();
  const [products, setProducts] = useState<ProductWithVariant[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  // Filtre state'leri
  const [colors, setColors] = useState<Color[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [categoryId, selectedColors, selectedSizes, minPrice, maxPrice, sortBy]);

  const loadInitialData = async () => {
    try {
      const [catRes, colorRes, sizeRes] = await Promise.all([
        getCategories(),
        getColors(),
        getSizes()
      ]);

      if (catRes.success) {
        const found = catRes.data.find((c: Category) => c.id === categoryId);
        setCategory(found || null);
      }
      if (colorRes.success) setColors(colorRes.data);
      if (sizeRes.success) setSizes(sizeRes.data);
    } catch (err) {
      console.error("Veri yükleme hatası:", err);
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      // Kategori bilgisini güncelle
      const catRes = await getCategories();
      if (catRes.success) {
        const found = catRes.data.find((c: Category) => c.id === categoryId);
        setCategory(found || null);
      }

      const filter: ProductFilter = {
        categoryId: categoryId,
        sortBy: sortBy
      };

      if (minPrice) filter.minPrice = parseFloat(minPrice);
      if (maxPrice) filter.maxPrice = parseFloat(maxPrice);
      if (selectedColors.length > 0) filter.colorIds = selectedColors;
      if (selectedSizes.length > 0) filter.sizeIds = selectedSizes;

      const result = await filterProducts(filter);
      
      if (result.success) {
        setProducts(result.data);
      }
    } catch (err) {
      console.error("Ürün yükleme hatası:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleColorToggle = (colorId: string) => {
    setSelectedColors(prev =>
      prev.includes(colorId)
        ? prev.filter(id => id !== colorId)
        : [...prev, colorId]
    );
  };

  const handleSizeToggle = (sizeId: string) => {
    setSelectedSizes(prev =>
      prev.includes(sizeId)
        ? prev.filter(id => id !== sizeId)
        : [...prev, sizeId]
    );
  };

  const clearFilters = () => {
    setSelectedColors([]);
    setSelectedSizes([]);
    setMinPrice("");
    setMaxPrice("");
    setSortBy("newest");
  };

  const hasActiveFilters = selectedColors.length > 0 || selectedSizes.length > 0 || minPrice || maxPrice;

  const handleQuickAdd = async (e: React.MouseEvent, product: ProductWithVariant) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      alert("Sepete eklemek için giriş yapmalısınız.");
      return;
    }

    if (!product.defaultVariantId) {
      alert("Stok bilgisi eksik. Detay sayfasına gidin.");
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
    <div className="bg-gray-50 min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-black transition">Ana Sayfa</Link>
            <span>/</span>
            <span className="text-black font-medium">{category?.name || "Kategori"}</span>
          </div>
        </div>
      </div>

      {/* Başlık ve Sıralama */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-light tracking-wide text-black">
                {category?.name || "Ürünler"}
              </h1>
              <p className="text-gray-500 text-sm mt-1">{products.length} ürün bulundu</p>
            </div>

            <div className="flex items-center gap-4">
              {/* Mobil Filtre Butonu */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="md:hidden flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filtrele
                {hasActiveFilters && (
                  <span className="w-2 h-2 bg-black rounded-full"></span>
                )}
              </button>

              {/* Sıralama */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-black"
              >
                <option value="newest">En Yeniler</option>
                <option value="price_asc">Fiyat: Düşükten Yükseğe</option>
                <option value="price_desc">Fiyat: Yüksekten Düşüğe</option>
                <option value="name_asc">A-Z</option>
                <option value="name_desc">Z-A</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Filtre Paneli - Desktop */}
          <div className={`${showFilters ? 'block' : 'hidden'} md:block w-full md:w-64 flex-shrink-0`}>
            <div className="bg-white rounded-xl border border-gray-100 p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-medium text-gray-900">Filtreler</h3>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    Temizle
                  </button>
                )}
              </div>

              {/* Fiyat Aralığı */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Fiyat Aralığı</h4>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="Min"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black"
                  />
                  <span className="text-gray-400">-</span>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Max"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              {/* Renkler */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Renk</h4>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => (
                    <button
                      key={color.id}
                      onClick={() => handleColorToggle(color.id)}
                      className={`w-8 h-8 rounded-full border-2 transition ${
                        selectedColors.includes(color.id)
                          ? 'border-black scale-110'
                          : 'border-gray-200 hover:border-gray-400'
                      }`}
                      style={{ backgroundColor: color.hexCode }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              {/* Bedenler */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Beden</h4>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size.id}
                      onClick={() => handleSizeToggle(size.id)}
                      className={`px-3 py-1.5 text-sm border rounded-lg transition ${
                        selectedSizes.includes(size.id)
                          ? 'bg-black text-white border-black'
                          : 'border-gray-200 hover:border-black'
                      }`}
                    >
                      {size.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobil Kapat Butonu */}
              <button
                onClick={() => setShowFilters(false)}
                className="md:hidden w-full bg-black text-white py-3 rounded-lg mt-4"
              >
                Filtreleri Uygula
              </button>
            </div>
          </div>

          {/* Ürün Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-500 mb-4">Bu kriterlere uygun ürün bulunamadı.</p>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-black underline hover:no-underline"
                  >
                    Filtreleri temizle
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {products.map(product => (
                  <Link 
                    key={product.id} 
                    to={`/products/${product.id}`}
                    className="group block"
                  >
                    <div className="relative h-[240px] md:h-[320px] mb-3 overflow-hidden rounded-xl bg-gray-100">
                      {product.coverImage ? (
                        <img 
                          src={product.coverImage} 
                          alt={product.name} 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-gray-400">Resim Yok</div>
                      )}
                      
                      <button 
                        onClick={(e) => handleQuickAdd(e, product)}
                        className="hidden md:block absolute bottom-4 left-4 right-4 bg-white text-black py-2.5 rounded-lg font-medium text-sm opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all hover:bg-black hover:text-white"
                      >
                        Hızlı Ekle
                      </button>
                    </div>

                    <div className="px-1">
                      <h3 className="font-medium text-gray-900 line-clamp-1">{product.name}</h3>
                      <p className="text-sm text-gray-500">{product.categoryName}</p>
                      <p className="font-bold text-gray-900 mt-1">{product.price} ₺</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}