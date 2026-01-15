import { useState } from "react";
import { Link } from "react-router-dom";
import { login as loginService } from "../services/authService";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  
  const { login } = useAuth(); 

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setError("");

    const result = await loginService({ email, password, rememberMe });

    if (result.success && result.data) {
      login(result.data.accessToken, result.data.userId, result.data.role, result.data.expiration);
      window.location.href = "/"; 
    } else {
      setError(result.message || "Giriş başarısız.");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50 py-12">
      <form onSubmit={handleLogin} className="bg-white p-8 rounded-xl shadow-sm w-full max-w-sm mx-4 border border-gray-100">
        <h1 className="text-2xl font-light tracking-wide mb-6 text-center text-gray-900">Giriş Yap</h1>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-gray-600 text-sm mb-2">E-Posta</label>
          <input 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:border-black transition"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-600 text-sm mb-2">Şifre</label>
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:border-black transition"
            required
          />
        </div>

        <div className="mb-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-black focus:ring-black cursor-pointer"
            />
            <span className="text-sm text-gray-600">Beni hatırla</span>
          </label>
        </div>

        <button type="submit" className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition font-medium">
          Giriş Yap
        </button>

        <p className="text-center text-gray-500 text-sm mt-6">
          Hesabın yok mu?{" "}
          <Link to="/register" className="text-black font-medium hover:underline">
            Kayıt Ol
          </Link>
        </p>
      </form>
    </div>
  );
}