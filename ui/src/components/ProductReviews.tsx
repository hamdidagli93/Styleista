import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { 
  getProductComments, 
  getProductRating, 
  addComment, 
  hasUserCommented,
  type Comment 
} from "../services/commentService";
import StarRating from "./StarRating";

interface ProductReviewsProps {
  productId: string;
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const { isAuthenticated } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [userHasCommented, setUserHasCommented] = useState(false);
  
  // Form state
  const [showForm, setShowForm] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newText, setNewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, [productId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [commentsRes, ratingRes] = await Promise.all([
        getProductComments(productId),
        getProductRating(productId)
      ]);

      if (commentsRes.success) setComments(commentsRes.data);
      if (ratingRes.success) setAverageRating(ratingRes.data);

      // Kullanıcı giriş yapmışsa, daha önce yorum yapmış mı kontrol et
      if (isAuthenticated) {
        const hasCommentedRes = await hasUserCommented(productId);
        if (hasCommentedRes.success) setUserHasCommented(hasCommentedRes.data);
      }
    } catch (err) {
      console.error("Yorumlar yüklenemedi:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (newText.length < 10) {
      setError("Yorum en az 10 karakter olmalıdır.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await addComment({
        productId,
        text: newText,
        starRating: newRating
      });

      if (res.success) {
        alert(res.message || "Yorumunuz gönderildi, onay bekliyor.");
        setShowForm(false);
        setNewText("");
        setNewRating(5);
        setUserHasCommented(true);
      } else {
        setError(res.message || "Yorum gönderilemedi.");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Bir hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  if (loading) return <div className="py-8 text-center text-gray-500">Yorumlar yükleniyor...</div>;

  return (
    <div className="mt-12 border-t pt-8">
      {/* Başlık ve Ortalama Puan */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Değerlendirmeler</h2>
          <div className="flex items-center gap-2 mt-1">
            <StarRating rating={Math.round(averageRating)} size="md" />
            <span className="text-gray-600">
              {averageRating > 0 ? `${averageRating.toFixed(1)} / 5` : "Henüz değerlendirme yok"}
            </span>
            <span className="text-gray-400">({comments.length} yorum)</span>
          </div>
        </div>

        {/* Yorum Yaz Butonu */}
        {isAuthenticated && !userHasCommented && !showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-black text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-800 transition"
          >
            Yorum Yaz
          </button>
        )}
      </div>

      {/* Yorum Formu */}
      {showForm && (
        <div className="bg-gray-50 rounded-xl p-6 mb-8">
          <h3 className="text-lg font-bold mb-4">Değerlendirmenizi Yazın</h3>
          
          <form onSubmit={handleSubmit}>
            {/* Yıldız Seçimi */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Puanınız</label>
              <StarRating 
                rating={newRating} 
                interactive={true} 
                onRatingChange={setNewRating}
                size="lg"
              />
            </div>

            {/* Yorum Metni */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Yorumunuz</label>
              <textarea
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="Bu ürün hakkında düşüncelerinizi paylaşın... (en az 10 karakter)"
                rows={4}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-black resize-none"
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg mb-4 text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`px-6 py-2 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition ${
                  submitting ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {submitting ? "Gönderiliyor..." : "Gönder"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Giriş Yapmamış Kullanıcı Uyarısı */}
      {!isAuthenticated && (
        <div className="bg-gray-50 rounded-xl p-6 mb-8 text-center">
          <p className="text-gray-600">
            Yorum yapmak için{" "}
            <a href="/login" className="text-black font-bold hover:underline">giriş yapın</a>
          </p>
        </div>
      )}

      {/* Zaten Yorum Yapmış Kullanıcı */}
      {isAuthenticated && userHasCommented && !showForm && (
        <div className="bg-green-50 rounded-xl p-4 mb-8 text-center">
          <p className="text-green-700">✓ Bu ürüne zaten yorum yaptınız.</p>
        </div>
      )}

      {/* Yorum Listesi */}
      {comments.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          Henüz yorum yapılmamış. İlk yorumu siz yapın!
        </div>
      ) : (
        <div className="space-y-6">
          {comments.map((comment) => (
            <div key={comment.id} className="border-b border-gray-100 pb-6 last:border-0">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900">{comment.userName || "Anonim"}</span>
                    <StarRating rating={comment.starRating} size="sm" />
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{formatDate(comment.createdDate)}</p>
                </div>
              </div>
              <p className="mt-3 text-gray-700">{comment.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}