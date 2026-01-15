import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState, useRef, useCallback } from "react";
import { getCategories, type Category } from "../services/categoryService";
import { searchProducts } from "../services/productService";

interface SearchProduct {
  id: string;
  name: string;
  price: number;
  categoryName: string;
  coverImage: string | null;
}

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const navigate = useNavigate();
  
  // Arama state'leri
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchProduct[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  // Dışarı tıklayınca sonuçları kapat
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search
  const performSearch = useCallback(async (query: string) => {
    if (query.trim().length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    setIsSearching(true);
    try {
      const response = await searchProducts(query, 6);
      if (response.success) {
        setSearchResults(response.data);
        setShowResults(true);
      }
    } catch (err) {
      console.error("Arama hatası:", err);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Input değiştiğinde debounce ile arama
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);

    // Önceki timeout'u temizle
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // 300ms bekle sonra ara
    debounceRef.current = window.setTimeout(() => {
      performSearch(value);
    }, 300);
  };

  const loadCategories = async () => {
    try {
      const res = await getCategories();
      if (res.success) setCategories(res.data);
    } catch (err) {
      console.error("Kategori yükleme hatası:", err);
    }
  };

  const handleProductClick = (productId: string) => {
    setShowResults(false);
    setSearchQuery("");
    navigate(`/products/${productId}`);
  };

  // Ana kategoriler (parentId olmayanlar)
  const mainCategories = categories.filter(c => !c.parentId);
  
  // Alt kategorileri getir
  const getSubCategories = (parentId: string) => {
    return categories.filter(c => c.parentId === parentId);
  };

  return (
    <>
      {/* ÜST BAR - Bilgilendirme */}
      <div className="bg-black text-white text-xs py-2">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <span className="tracking-wider">ÜCRETSİZ KARGO | 500₺ ÜZERİ ALIŞVERİŞLERDE</span>
          <div className="flex items-center gap-6">
            <a href="tel:+908501234567" className="hover:text-gray-300 transition">
              +90 850 123 45 67
            </a>
          </div>
        </div>
      </div>

      {/* ANA NAVBAR */}
      <nav className="bg-white sticky top-0 z-50 shadow-sm">
        {/* Logo ve Hesap Alanı */}
        <div className="border-b border-gray-100">
          <div className="container mx-auto px-4 h-20 flex items-center justify-between">
            
            {/* LOGO */}
            <Link to="/" className="group flex items-center gap-3">
              <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center group-hover:bg-gray-800 transition">
                <span className="text-white font-bold text-lg">S</span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-extralight tracking-[0.3em] text-black">STYLEISTA</span>
                <span className="text-[10px] tracking-[0.2em] text-gray-400 font-light">FASHION HOUSE</span>
              </div>
            </Link>

            {/* ARAMA ÇUBUĞU - Live Search with Debounce */}
            <div className="hidden lg:flex flex-1 max-w-md mx-12" ref={searchRef}>
              <div className="relative w-full">
                <input 
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onFocus={() => searchQuery.length >= 2 && setShowResults(true)}
                  placeholder="Ürün veya kategori ara..."
                  className="w-full border border-gray-200 rounded-full py-3 px-5 pr-12 text-sm focus:outline-none focus:border-black transition"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  {isSearching ? (
                    <div className="w-5 h-5 border-2 border-gray-300 border-t-black rounded-full animate-spin"></div>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  )}
                </div>

                {/* Arama Sonuçları Dropdown */}
                {showResults && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl overflow-hidden z-50">
                    {searchResults.length > 0 ? (
                      <>
                        <div className="px-4 py-2 bg-gray-50 border-b">
                          <span className="text-xs text-gray-500 font-medium">
                            {searchResults.length} sonuç bulundu
                          </span>
                        </div>
                        {searchResults.map((product) => (
                          <div
                            key={product.id}
                            onClick={() => handleProductClick(product.id)}
                            className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer transition"
                          >
                            <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                              {product.coverImage ? (
                                <img 
                                  src={product.coverImage} 
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                                  Resim
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                              <p className="text-xs text-gray-500">{product.categoryName}</p>
                            </div>
                            <span className="text-sm font-bold text-gray-900">{product.price} ₺</span>
                          </div>
                        ))}
                      </>
                    ) : (
                      <div className="p-4 text-center text-gray-500 text-sm">
                        "{searchQuery}" için sonuç bulunamadı
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* SAĞ TARAF - Hesap & Sepet */}
            <div className="flex items-center gap-6">
              {isAuthenticated ? (
                <>
                  {/* Hesabım - Hover Dropdown */}
                  <div className="relative group">
                    <div className="flex items-center gap-2 text-gray-600 hover:text-black transition cursor-pointer py-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span className="text-sm font-medium hidden sm:inline">Hesabım</span>
                    </div>
                    {/* Dropdown */}
                    <div className="absolute right-0 top-full pt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                      <div className="bg-white border border-gray-200 rounded-lg shadow-xl py-2 min-w-[180px]">
                        <Link to="/profile" className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-black transition">
                          Profilim
                        </Link>
                        <Link to="/orders" className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-black transition">
                          Siparişlerim
                        </Link>
                        <Link to="/favorites" className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-black transition">
                          Favorilerim
                        </Link>
                        <Link to="/addresses" className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-black transition">
                          Adreslerim
                        </Link>
                        <hr className="my-2 border-gray-100" />
                        <button 
                          onClick={logout}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition"
                        >
                          Çıkış Yap
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Favoriler */}
                  <Link to="/favorites" className="flex items-center gap-2 text-gray-600 hover:text-red-500 transition">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    <span className="text-sm font-medium hidden sm:inline">Favorilerim</span>
                  </Link>

                  {/* Sepet */}
                  <Link to="/cart" className="flex items-center gap-2 text-gray-600 hover:text-black transition">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <span className="text-sm font-medium hidden sm:inline">Sepetim</span>
                  </Link>
                </>
              ) : (
                <div className="flex items-center gap-4">
                  <Link to="/login" className="flex items-center gap-2 text-gray-600 hover:text-black transition">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="text-sm font-medium">Giriş Yap</span>
                  </Link>
                  <Link to="/register" className="bg-black text-white px-5 py-2.5 text-sm font-medium hover:bg-gray-800 transition tracking-wide">
                    KAYIT OL
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* KATEGORİ MENÜSÜ */}
        <div className="border-b border-gray-100">
          <div className="container mx-auto px-4">
            <ul className="flex items-center justify-center gap-1">
              {/* Ana Sayfa */}
              <li>
                <Link 
                  to="/" 
                  className="block px-5 py-4 text-sm font-medium tracking-wide text-gray-700 hover:text-black hover:bg-gray-50 transition"
                >
                  ANA SAYFA
                </Link>
              </li>

              {/* Dinamik Kategoriler */}
              {mainCategories.map((category) => {
                const subCategories = getSubCategories(category.id);
                const hasSubCategories = subCategories.length > 0;

                return (
                  <li key={category.id} className="relative group">
                    <Link 
                      to={`/kategori/${category.id}`}
                      className="flex items-center gap-1 px-5 py-4 text-sm font-medium tracking-wide text-gray-700 hover:text-black hover:bg-gray-50 transition"
                    >
                      {category.name.toUpperCase()}
                      {hasSubCategories && (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      )}
                    </Link>

                    {/* Alt Kategoriler Dropdown - Hover */}
                    {hasSubCategories && (
                      <div className="absolute left-0 top-full pt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                        <div className="bg-white border border-gray-200 shadow-xl min-w-[220px] py-2">
                          <div className="px-4 py-2 border-b border-gray-100">
                            <span className="text-xs font-bold text-gray-400 tracking-wider">
                              {category.name.toUpperCase()}
                            </span>
                          </div>
                          {subCategories.map((sub) => (
                            <Link
                              key={sub.id}
                              to={`/kategori/${sub.id}`}
                              className="block px-4 py-3 text-sm text-gray-600 hover:bg-gray-50 hover:text-black hover:pl-6 transition-all"
                            >
                              {sub.name}
                            </Link>
                          ))}
                          <div className="px-4 py-2 border-t border-gray-100 mt-2">
                            <Link 
                              to={`/kategori/${category.id}`}
                              className="text-xs font-medium text-black hover:underline"
                            >
                              Tümünü Gör →
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}

              {/* Yeni Gelenler - Statik */}
              <li>
                <Link 
                  to="/yeni-gelenler"
                  className="block px-5 py-4 text-sm font-medium tracking-wide text-red-600 hover:text-red-700 hover:bg-red-50 transition"
                >
                  YENİ GELENLER
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </>
  );
}