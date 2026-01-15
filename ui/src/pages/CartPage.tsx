import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api"; 
import { getMyCart, removeFromCart, updateCartItemQuantity, type Cart } from "../services/cartService";
import { validateCoupon, getMyCoupons, type ApplyCouponResult, type UserCoupon } from "../services/couponService";
import { initiatePayment } from "../services/paymentService";

interface Address {
  id: string;
  title: string;
  city: string;
  district: string;
  fullAddress: string;
}

export default function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(""); 
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  
  // Modal ve Ödeme Durumları
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Kupon
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<ApplyCouponResult | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [myCoupons, setMyCoupons] = useState<UserCoupon[]>([]);
  const [showMyCoupons, setShowMyCoupons] = useState(false);

  // iyzico Modal
  const [checkoutFormContent, setCheckoutFormContent] = useState<string>("");
  const [showIyzicoModal, setShowIyzicoModal] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  // iyzico script yükle
  useEffect(() => {
    if (showIyzicoModal && checkoutFormContent) {
      // Önceki script ve global değişkenleri temizle
      const existingScript = document.getElementById('iyzipay-script');
      if (existingScript) {
        existingScript.remove();
      }
      
      // iyzico global değişkenini temizle
      if ((window as any).iyziInit) {
        delete (window as any).iyziInit;
      }

      // Checkout form container'ı temizle
      const container = document.getElementById('iyzipay-checkout-form');
      if (container) {
        container.innerHTML = '';
      }

      // Script içeriğini parse et
      const scriptMatch = checkoutFormContent.match(/<script[^>]*>([\s\S]*?)<\/script>/);
      if (scriptMatch && scriptMatch[1]) {
        const scriptContent = scriptMatch[1];
        
        // Kısa gecikme ile script'i yükle
        setTimeout(() => {
          const script = document.createElement('script');
          script.id = 'iyzipay-script';
          script.type = 'text/javascript';
          script.text = scriptContent;
          document.body.appendChild(script);
        }, 100);
      }
    }

    // Cleanup
    return () => {
      const script = document.getElementById('iyzipay-script');
      if (script) {
        script.remove();
      }
      if ((window as any).iyziInit) {
        delete (window as any).iyziInit;
      }
      const container = document.getElementById('iyzipay-checkout-form');
      if (container) {
        container.innerHTML = '';
      }
    };
  }, [showIyzicoModal, checkoutFormContent]);

  const loadData = async () => {
    setLoading(true);
    setError(""); 

    try {
      const cartRes = await getMyCart();
      if (cartRes.success) {
        setCart(cartRes.data);
      } else {
        setError(cartRes.message || "Sepet boş.");
      }

      const addressRes = await api.get("/addresses");
      if (addressRes.data.success && addressRes.data.data.length > 0) {
        setAddresses(addressRes.data.data);
        setSelectedAddressId(addressRes.data.data[0].id);
      }

      try {
        const couponRes = await getMyCoupons();
        if (couponRes.success) {
          setMyCoupons(couponRes.data);
        }
      } catch (err) {
        console.error("Kuponlar yüklenemedi:", err);
      }

    } catch (err) {
      console.error("Veri yükleme hatası:", err);
      setError("Veriler yüklenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveItem = async (cartItemId: string) => {
    try {
      const res = await removeFromCart(cartItemId);
      if (res.success) {
        loadData();
        setAppliedCoupon(null);
        setCouponCode("");
      } else {
        alert(res.message || "Silme işlemi başarısız.");
      }
    } catch (err) {
      console.error("Silme hatası:", err);
    }
  };

  const handleUpdateQuantity = async (cartItemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      const res = await updateCartItemQuantity(cartItemId, newQuantity);
      if (res.success) {
        loadData();
        setAppliedCoupon(null);
        setCouponCode("");
      } else {
        alert(res.message || "Güncelleme başarısız.");
      }
    } catch (err) {
      console.error("Güncelleme hatası:", err);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    await handleApplyCouponWithCode(couponCode.trim());
  };

  const handleApplyCouponWithCode = async (code: string) => {
    setCouponLoading(true);
    setCouponError("");
    
    try {
      const res = await validateCoupon(code, cart?.totalPrice || 0);
      if (res.success && res.data.success) {
        setAppliedCoupon(res.data);
        setCouponCode(code);
        setCouponError("");
      } else {
        setCouponError(res.data?.message || res.message || "Kupon uygulanamadı.");
        setAppliedCoupon(null);
      }
    } catch (err: any) {
      setCouponError(err.response?.data?.message || "Kupon doğrulanırken hata oluştu.");
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleSelectMyCoupon = (coupon: UserCoupon) => {
    setShowMyCoupons(false);
    handleApplyCouponWithCode(coupon.code);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
  };

  const getFinalTotal = () => {
    if (!cart) return 0;
    return appliedCoupon ? appliedCoupon.newTotal : cart.totalPrice;
  };

  const handleOpenCheckout = () => {
    if (addresses.length === 0) {
      alert("Sistemde kayıtlı adresiniz yok. Lütfen önce adres ekleyin.");
      navigate("/addresses");
      return;
    }
    setIsCheckoutOpen(true);
  };

  const handleCloseIyzicoModal = () => {
    setShowIyzicoModal(false);
    setCheckoutFormContent("");
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedAddressId) {
      alert("Teslimat adresi seçin");
      return;
    }
    
    setIsProcessing(true);

    try {
      const result = await initiatePayment({
        addressId: selectedAddressId,
        couponCode: appliedCoupon ? couponCode : undefined
      });

      if (result.success && result.data?.checkoutFormContent) {
        setCheckoutFormContent(result.data.checkoutFormContent);
        setIsCheckoutOpen(false);
        setShowIyzicoModal(true);
        setIsProcessing(false);
      } else {
        alert("Hata: " + (result.data?.message || result.message || "Ödeme başlatılamadı."));
        setIsProcessing(false);
      }
    } catch (err: any) {
      console.error("Ödeme Hatası:", err);
      alert(err.response?.data?.message || "Ödeme başlatılırken bir hata oluştu.");
      setIsProcessing(false);
    }
  };

  const selectedAddress = addresses.find(a => a.id === selectedAddressId);

  if (loading) return <div className="text-center p-20 text-gray-500 font-medium">Sepet yükleniyor...</div>;

  if (!cart || !cart.cartItems || cart.cartItems.length === 0) {
    return (
      <div className="text-center p-20 min-h-[60vh] flex flex-col justify-center items-center">
        <h2 className="text-3xl font-black text-gray-900 mb-4">Sepetiniz Boş 😔</h2>
        <p className="text-gray-500 mb-8">Henüz harika ürünlerimizden birini seçmediniz mi?</p>
        <button onClick={() => navigate("/")} className="bg-black text-white px-8 py-3 rounded-full hover:bg-gray-800 transition font-bold shadow-lg">
          Alışverişe Başla
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen pt-24">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-black mb-8 text-gray-900 tracking-tight">ALIŞVERİŞ SEPETİM</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
            <strong className="font-bold">Hata: </strong>
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Ürün Listesi */}
          <div className="lg:col-span-2 space-y-4">
            {cart.cartItems.map((item) => (
              <div key={item.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-center transition hover:shadow-md">
                <div className="w-24 h-32 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200">
                  {item.imagePath ? (
                    <img src={item.imagePath} alt={item.productName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs font-medium">Resim Yok</div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-gray-900 leading-tight">{item.productName}</h3>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {item.colorName && (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">{item.colorName}</span>
                    )}
                    {item.sizeName && (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">{item.sizeName}</span>
                    )}
                  </div>
                  <p className="text-xl font-black text-gray-900 mt-2">{item.price} ₺</p>
                </div>
                
                {/* Miktar Kontrolü */}
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                    className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 font-bold transition"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-bold">{item.quantity}</span>
                  <button 
                    onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                    className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 font-bold transition"
                  >
                    +
                  </button>
                </div>
                
                {/* Silme Butonu */}
                <button 
                  onClick={() => handleRemoveItem(item.id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition"
                  title="Ürünü Sil"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>

          {/* Özet Paneli */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit sticky top-24">
            <h2 className="text-lg font-black text-gray-900 mb-4 tracking-tight">SİPARİŞ ÖZETİ</h2>
            
            {/* Kupon Kodu Alanı */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">İndirim Kodu</label>
              {appliedCoupon ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-green-700">{appliedCoupon.couponCode}</span>
                      <p className="text-sm text-green-600">
                        {appliedCoupon.discountType === 3 
                          ? "Ücretsiz Kargo" 
                          : `-${appliedCoupon.discountAmount.toFixed(2)} ₺`}
                      </p>
                    </div>
                    <button 
                      onClick={handleRemoveCoupon}
                      className="text-red-500 hover:text-red-700 text-sm font-medium"
                    >
                      Kaldır
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Kupon kodunuz"
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !couponCode.trim()}
                      className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
                    >
                      {couponLoading ? "..." : "Uygula"}
                    </button>
                  </div>
                  
                  {/* Kullanıcının Kuponları */}
                  {myCoupons.length > 0 && (
                    <div className="relative">
                      <button
                        onClick={() => setShowMyCoupons(!showMyCoupons)}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                      >
                        🎟️ Kuponlarım ({myCoupons.length})
                        <svg className={`w-4 h-4 transition-transform ${showMyCoupons ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      {showMyCoupons && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                          {myCoupons.filter(c => c.isValid).map((coupon) => (
                            <button
                              key={coupon.id}
                              onClick={() => handleSelectMyCoupon(coupon)}
                              className="w-full text-left p-3 hover:bg-gray-50 border-b last:border-b-0 transition"
                            >
                              <div className="flex justify-between items-center">
                                <span className="font-mono font-bold text-sm">{coupon.code}</span>
                                <span className="text-green-600 text-sm font-medium">
                                  {coupon.discountType === 1 && `%${coupon.discountValue}`}
                                  {coupon.discountType === 2 && `${coupon.discountValue} TL`}
                                  {coupon.discountType === 3 && "Ücretsiz Kargo"}
                                </span>
                              </div>
                              {coupon.description && (
                                <p className="text-xs text-gray-500 mt-1">{coupon.description}</p>
                              )}
                              {coupon.minimumOrderAmount && (
                                <p className="text-xs text-gray-400 mt-1">Min. {coupon.minimumOrderAmount} TL</p>
                              )}
                            </button>
                          ))}
                          {myCoupons.filter(c => c.isValid).length === 0 && (
                            <p className="p-3 text-sm text-gray-500 text-center">Kullanılabilir kupon yok</p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
              {couponError && (
                <p className="text-red-500 text-sm mt-2">{couponError}</p>
              )}
            </div>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Ara Toplam</span>
                <span>{cart.totalPrice.toFixed(2)} ₺</span>
              </div>
              {appliedCoupon && appliedCoupon.discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>İndirim</span>
                  <span>-{appliedCoupon.discountAmount.toFixed(2)} ₺</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Kargo</span>
                <span className="text-green-600 font-bold">
                  {appliedCoupon?.freeShipping ? "Bedava (Kupon)" : "Bedava"}
                </span>
              </div>
            </div>

            <div className="flex justify-between mb-8 text-2xl font-black text-gray-900 border-t border-dashed border-gray-200 pt-6">
              <span>Toplam</span>
              <span>{getFinalTotal().toFixed(2)} ₺</span>
            </div>

            <button 
              onClick={handleOpenCheckout}
              className="w-full py-4 rounded-xl font-bold text-lg transition-all bg-black text-white hover:bg-gray-800 shadow-xl"
            >
              Sepeti Onayla & Öde
            </button>
            
            {addresses.length === 0 && (
              <p className="text-xs text-red-500 text-center mt-3 font-medium bg-red-50 p-2 rounded">
                * Sipariş vermek için <Link to="/addresses" className="underline">adres eklemeniz</Link> gerekiyor.
              </p>
            )}

            <div className="mt-6 flex justify-center gap-2 opacity-50">
              <div className="h-6 w-10 bg-gray-200 rounded flex items-center justify-center text-[8px] font-bold text-blue-800">VISA</div>
              <div className="h-6 w-10 bg-gray-200 rounded flex items-center justify-center text-[8px] font-bold text-red-600">MASTER</div>
              <div className="h-6 w-10 bg-gray-200 rounded flex items-center justify-center text-[8px] font-bold text-blue-500">TROY</div>
            </div>
          </div>

        </div>
      </div>

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => !isProcessing && setIsCheckoutOpen(false)}
          ></div>

          <div className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
            
            {/* Header */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-black text-gray-900">Siparişi Onayla</h2>
                <p className="text-gray-500 text-sm">Ödeme için yönlendirileceksiniz</p>
              </div>
              <button 
                onClick={() => !isProcessing && setIsCheckoutOpen(false)} 
                className="text-gray-400 hover:text-black transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6">
              {/* Teslimat Adresi */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 bg-black text-white rounded-full flex items-center justify-center text-xs">1</span>
                  Teslimat Adresi
                </h3>
                
                {addresses.length > 1 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {addresses.map((addr) => (
                      <label 
                        key={addr.id}
                        className={`block p-3 rounded-xl border-2 cursor-pointer transition ${
                          selectedAddressId === addr.id 
                            ? 'border-black bg-gray-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          value={addr.id}
                          checked={selectedAddressId === addr.id}
                          onChange={(e) => setSelectedAddressId(e.target.value)}
                          className="sr-only"
                        />
                        <p className="font-bold text-gray-900">{addr.title}</p>
                        <p className="text-sm text-gray-600">{addr.fullAddress}</p>
                        <p className="text-sm text-gray-500">{addr.district} / {addr.city}</p>
                      </label>
                    ))}
                  </div>
                ) : selectedAddress ? (
                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-sm">
                    <p className="font-bold text-gray-900">{selectedAddress.title}</p>
                    <p className="text-gray-600">{selectedAddress.fullAddress}</p>
                    <p className="text-gray-500">{selectedAddress.district} / {selectedAddress.city}</p>
                  </div>
                ) : null}
              </div>

              {/* Sipariş Özeti */}
              <div className="mb-6 bg-gray-50 rounded-xl p-4">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 bg-black text-white rounded-full flex items-center justify-center text-xs">2</span>
                  Sipariş Özeti
                </h3>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ara Toplam</span>
                    <span>{cart?.totalPrice.toFixed(2)} ₺</span>
                  </div>
                  {appliedCoupon && appliedCoupon.discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>İndirim ({appliedCoupon.couponCode})</span>
                      <span>-{appliedCoupon.discountAmount.toFixed(2)} ₺</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Kargo</span>
                    <span className="text-green-600 font-medium">Ücretsiz</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-200">
                    <span>Toplam</span>
                    <span>{getFinalTotal().toFixed(2)} ₺</span>
                  </div>
                </div>
              </div>

              {/* Ödeme Butonu */}
              <button 
                onClick={handlePayment}
                disabled={isProcessing || !selectedAddressId}
                className="w-full bg-black text-white py-4 rounded-xl font-bold hover:bg-gray-800 transition shadow-lg flex justify-center items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Ödeme Hazırlanıyor...
                  </>
                ) : (
                  <>💳 Güvenli Ödemeye Geç</>
                )}
              </button>

              <p className="text-center text-xs text-gray-400 mt-4">
                🔒 iyzico güvencesiyle ödeme yapacaksınız
              </p>
            </div>
          </div>
        </div>
      )}

      {/* iyzico Ödeme Modal */}
      {showIyzicoModal && (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={handleCloseIyzicoModal}
          ></div>
          
          <div className="relative bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-gray-900 px-6 py-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="text-white font-bold">Güvenli Ödeme</span>
                <span className="bg-green-500 text-white text-xs px-2 py-1 rounded">SSL</span>
              </div>
              <button 
                onClick={handleCloseIyzicoModal}
                className="text-gray-400 hover:text-white transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* iyzico Form Container */}
            <div id="iyzipay-checkout-form" className="p-4 min-h-[500px]"></div>
          </div>
        </div>
      )}
    </div>
  );
}