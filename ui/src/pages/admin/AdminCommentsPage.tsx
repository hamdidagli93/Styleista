import { useEffect, useState } from "react";
import { getAllComments, approveComment, rejectComment, deleteComment, type Comment } from "../../services/commentService";
import StarRating from "../../components/StarRating";

export default function AdminCommentsPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");

  useEffect(() => {
    loadComments();
  }, []);

  const loadComments = async () => {
    try {
      const res = await getAllComments();
      if (res.success) {
        setComments(res.data);
      }
    } catch (err) {
      console.error("Yorumlar yüklenemedi:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      const res = await approveComment(id);
      if (res.success) {
        setComments(prev => prev.map(c => c.id === id ? { ...c, isApproved: true } : c));
      }
    } catch (err) {
      console.error("Onaylama hatası:", err);
    }
  };

  const handleReject = async (id: string) => {
    try {
      const res = await rejectComment(id);
      if (res.success) {
        setComments(prev => prev.map(c => c.id === id ? { ...c, isApproved: false } : c));
      }
    } catch (err) {
      console.error("Reddetme hatası:", err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu yorumu silmek istediğinize emin misiniz?")) return;
    
    try {
      const res = await deleteComment(id);
      if (res.success) {
        setComments(prev => prev.filter(c => c.id !== id));
      }
    } catch (err) {
      console.error("Silme hatası:", err);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const filteredComments = comments.filter(c => {
    if (filter === "pending") return !c.isApproved;
    if (filter === "approved") return c.isApproved;
    return true;
  });

  const pendingCount = comments.filter(c => !c.isApproved).length;

  if (loading) return <div className="p-6 text-center">Yükleniyor...</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Yorum Yönetimi</h1>
          <p className="text-gray-500 mt-1">
            Toplam {comments.length} yorum
            {pendingCount > 0 && (
              <span className="ml-2 bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full text-sm">
                {pendingCount} onay bekliyor
              </span>
            )}
          </p>
        </div>

        {/* Filtre */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filter === "all" ? "bg-black text-white" : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            Tümü
          </button>
          <button
            onClick={() => setFilter("pending")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filter === "pending" ? "bg-yellow-500 text-white" : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            Bekleyenler
          </button>
          <button
            onClick={() => setFilter("approved")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filter === "approved" ? "bg-green-500 text-white" : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            Onaylananlar
          </button>
        </div>
      </div>

      {filteredComments.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border">
          <p className="text-gray-500">Yorum bulunamadı.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredComments.map((comment) => (
            <div key={comment.id} className="bg-white rounded-xl border p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* Üst Kısım */}
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-bold text-gray-900">{comment.userName || "Anonim"}</span>
                    <StarRating rating={comment.starRating} size="sm" />
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      comment.isApproved 
                        ? "bg-green-100 text-green-700" 
                        : "bg-yellow-100 text-yellow-700"
                    }`}>
                      {comment.isApproved ? "Onaylı" : "Beklemede"}
                    </span>
                  </div>

                  {/* Ürün Bilgisi */}
                  <p className="text-sm text-gray-500 mb-2">
                    Ürün: <span className="font-medium text-gray-700">{comment.productName}</span>
                  </p>

                  {/* Yorum Metni */}
                  <p className="text-gray-700">{comment.text}</p>

                  {/* Tarih */}
                  <p className="text-xs text-gray-400 mt-2">{formatDate(comment.createdDate)}</p>
                </div>

                {/* Aksiyonlar */}
                <div className="flex gap-2 ml-4">
                  {!comment.isApproved && (
                    <button
                      onClick={() => handleApprove(comment.id)}
                      className="px-3 py-1.5 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition"
                    >
                      Onayla
                    </button>
                  )}
                  {comment.isApproved && (
                    <button
                      onClick={() => handleReject(comment.id)}
                      className="px-3 py-1.5 bg-yellow-500 text-white rounded-lg text-sm font-medium hover:bg-yellow-600 transition"
                    >
                      Reddet
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(comment.id)}
                    className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition"
                  >
                    Sil
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}