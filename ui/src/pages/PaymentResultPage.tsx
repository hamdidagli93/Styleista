import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

export default function PaymentResultPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const success = searchParams.get("success") === "true";
  const code = searchParams.get("code");

  const getMessage = () => {
    if (success) return "Siparişiniz başarıyla oluşturuldu.";
    
    switch (code) {
      case "1": return "Ödeme bilgisi bulunamadı.";
      case "2": return "Ödeme başarısız oldu.";
      case "3": return "Bir hata oluştu.";
      default: return "Bir hata oluştu.";
    }
  };

  useEffect(() => {
    if (success) {
      setTimeout(() => {
        navigate("/orders");
      }, 3000);
    }
  }, [success, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
        {success ? (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Ödeme Başarılı! 🎉</h2>
            <p className="text-gray-500 mb-6">{getMessage()}</p>
            <p className="text-sm text-gray-400">Siparişlerinize yönlendiriliyorsunuz...</p>
          </>
        ) : (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Ödeme Başarısız</h2>
            <p className="text-gray-500 mb-6">{getMessage()}</p>
            <button
              onClick={() => navigate("/cart")}
              className="bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 transition"
            >
              Sepete Dön
            </button>
          </>
        )}
      </div>
    </div>
  );
}