// Dosya: src/pages/admin/AdminProductsPage.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProducts, deleteProduct, type Product } from "../../services/productService";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadProducts = async () => {
    setLoading(true);
    try {
      const result = await getProducts();
      if (result.success) setProducts(result.data);
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  };

  useEffect(() => { loadProducts(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Silmek istediğinize emin misiniz?")) return;
    const res = await deleteProduct(id);
    if (res.success) loadProducts();
    else alert(res.message);
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Ürün Yönetimi</h1>
        <button 
          onClick={() => navigate("/admin/products/new")}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-medium">
          + Yeni Ürün Ekle
        </button>
      </div>

      {loading ? <div>Yükleniyor...</div> : (
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b bg-gray-50 text-gray-500">
              <th className="p-4">Görsel</th>
              <th className="p-4">Ürün Adı</th>
              <th className="p-4">Fiyat</th>
              <th className="p-4 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p: any) => (
              <tr key={p.id || p.Id} className="border-b hover:bg-gray-50">
                <td className="p-4 w-20">
                   <img src={p.coverImage || p.CoverImage} className="w-12 h-12 object-cover rounded bg-gray-200" />
                </td>
                <td className="p-4">{p.name || p.Name}</td>
                <td className="p-4 font-bold">{p.price || p.Price} ₺</td>
                <td className="p-4 text-right">
                  <button onClick={() => navigate(`/admin/products/edit/${p.id || p.Id}`)} className="text-blue-600 mr-3">Düzenle</button>
                  <button onClick={() => handleDelete(p.id || p.Id)} className="text-red-600">Sil</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}