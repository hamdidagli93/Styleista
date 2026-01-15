import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { addToFavorites, removeFromFavorites } from "../services/favoriteService";

interface HeartButtonProps {
  productId: string;
  initialFavorite?: boolean;
  onToggle?: (isFavorite: boolean) => void;
  showLabel?: boolean;
}

export default function HeartButton({ productId, initialFavorite = false, onToggle, showLabel = false }: HeartButtonProps) {
  const [isFavorite, setIsFavorite] = useState(initialFavorite);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      alert("Favorilere eklemek için giriş yapmalısınız.");
      return;
    }

    setLoading(true);
    try {
      if (isFavorite) {
        const res = await removeFromFavorites(productId);
        if (res.success) {
          setIsFavorite(false);
          onToggle?.(false);
        }
      } else {
        const res = await addToFavorites(productId);
        if (res.success) {
          setIsFavorite(true);
          onToggle?.(true);
        }
      }
    } catch (err) {
      console.error("Favori hatası:", err);
    } finally {
      setLoading(false);
    }
  };

  // Label'lı versiyon (ProductDetailPage için)
  if (showLabel) {
    return (
      <button
        onClick={handleClick}
        disabled={loading}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
          isFavorite 
            ? "bg-red-50 border-red-200 text-red-600" 
            : "bg-white border-gray-300 text-gray-600 hover:border-red-300 hover:text-red-500"
        } ${loading ? "opacity-50" : ""}`}
      >
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          className="h-5 w-5" 
          fill={isFavorite ? "currentColor" : "none"} 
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
        <span className="text-sm font-medium">
          {loading ? "..." : (isFavorite ? "Favorilerde" : "Favorilere Ekle")}
        </span>
      </button>
    );
  }

  // Sadece ikon (HomePage için)
  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`p-2 rounded-full transition-all ${
        isFavorite 
          ? "bg-red-500 text-white" 
          : "bg-white/80 text-gray-600 hover:bg-white hover:text-red-500"
      } ${loading ? "opacity-50" : ""}`}
      title={isFavorite ? "Favorilerden Çıkar" : "Favorilere Ekle"}
    >
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className="h-5 w-5" 
        fill={isFavorite ? "currentColor" : "none"} 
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
  );
}