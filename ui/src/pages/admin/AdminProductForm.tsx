import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

// --- SERVİS IMPORTLARI (Type-Only Import Hatası Düzeltildi) ---
import { createProduct, getProductDetail, updateProduct } from "../../services/productService";

// Category
import { getCategories } from "../../services/categoryService";
import type { Category } from "../../services/categoryService";

// Color
import { getColors } from "../../services/colorService";
import type { Color } from "../../services/colorService";

// Size
import { getSizes } from "../../services/sizeService";
import type { Size } from "../../services/sizeService";

// Image Upload için Axios instance
import api from "../../services/api"; 

// Frontend'de tablo listelemesi için geçici tip
interface VariantItem {
  colorId: string;
  colorName: string;
  sizeId: string;
  sizeName: string;
  stockQuantity: number;
}

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  // --- FORM STATE ---
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    categoryId: "",
    imageUrl: "" // Backend'den gelen resim URL'i buraya
  });

  // Varyant Listesi
  const [variants, setVariants] = useState<VariantItem[]>([]);
  
  // Dropdown Verileri
  const [categories, setCategories] = useState<Category[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);

  // Varyant Seçim State'leri
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [currentStock, setCurrentStock] = useState("");

  const [loading, setLoading] = useState(false);

  // --- 1. VERİLERİ YÜKLE ---
  useEffect(() => {
    loadDefinitions();
    if (isEditMode && id) {
      loadProductDetail();
    }
  }, [id, isEditMode]);

  const loadDefinitions = async () => {
    try {
      // Promise.all ile tüm tanımları paralel çekiyoruz
      const [catRes, colRes, sizRes] = await Promise.all([
        getCategories(),
        getColors(),
        getSizes()
      ]);

      if (catRes.success) setCategories(catRes.data);
      if (colRes.success) setColors(colRes.data);
      if (sizRes.success) setSizes(sizRes.data);

    } catch (error) {
      console.error("Dropdown verileri yüklenirken hata:", error);
    }
  };

  const loadProductDetail = async () => {
     try {
       const res = await getProductDetail(id!);
       if (res.success && res.data) {
             // Ana resmi buluyoruz
             const mainImage = res.data.images?.find((img: any) => img.isMain)?.path || "";
             
             setFormData({
               name: res.data.name,
               description: res.data.description,
               price: res.data.price.toString(),
               categoryId: res.data.categoryId,
               imageUrl: mainImage
             });
             
             // Mevcut varyantları yükle (artık colorId ve sizeId de geliyor)
             if (res.data.variants && res.data.variants.length > 0) {
               const loadedVariants: VariantItem[] = res.data.variants.map((v: any) => ({
                 colorId: v.colorId,
                 colorName: v.colorName,
                 sizeId: v.sizeId,
                 sizeName: v.sizeName,
                 stockQuantity: v.stockQuantity
               }));
               setVariants(loadedVariants);
             }
       }
     } catch (err) {
         console.error("Ürün detayı hatası:", err);
     }
  };

  // --- 2. RESİM YÜKLEME (KRİTİK DÜZELTME BURADA YAPILDI) ---
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const data = new FormData();
      data.append("file", file); // Backend 'file' parametresi bekliyor

      try {
        // DİKKAT: ImagesController rotan: api/images/upload
        // api.ts zaten base URL'i (api/) içerdiği için sadece kalanı yazıyoruz:
        const res = await api.post("/images/upload", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        
        // Backend { url: "..." } dönüyor. Onu yakalayıp state'e atıyoruz.
        if(res.data && res.data.url) {
            setFormData({ ...formData, imageUrl: res.data.url });
        } else {
            console.error("Backend'den URL dönmedi:", res.data);
        }

      } catch (error) {
        console.error("Resim yükleme hatası:", error);
        alert("Resim yüklenirken hata oluştu. Backend konsolunu kontrol edin.");
      }
    }
  };

  // --- 3. VARYANT EKLEME ---
  const handleAddVariant = () => {
      if (!selectedColor || !selectedSize || !currentStock) {
          alert("Lütfen Renk, Beden ve Stok alanlarını eksiksiz doldurunuz.");
          return;
      }
      const colorObj = colors.find(c => c.id === selectedColor);
      const sizeObj = sizes.find(s => s.id === selectedSize);

      if (!colorObj || !sizeObj) return;

      // Aynı varyanttan zaten var mı kontrolü (Opsiyonel ama iyi olur)
      const exists = variants.some(v => v.colorId === selectedColor && v.sizeId === selectedSize);
      if(exists) {
          alert("Bu renk ve beden kombinasyonu zaten listede var.");
          return;
      }

      const newVariant: VariantItem = {
          colorId: selectedColor,
          colorName: colorObj.name,
          sizeId: selectedSize,
          sizeName: sizeObj.name,
          stockQuantity: Number(currentStock)
      };

      setVariants([...variants, newVariant]);
      setCurrentStock(""); // Sadece stoğu temizle, seri ekleme için renk/beden kalsın
  };

  const handleRemoveVariant = (index: number) => {
      const newVariants = [...variants];
      newVariants.splice(index, 1);
      setVariants(newVariants);
  };

  // --- 4. FORM GÖNDERME (KAYDET) ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.categoryId) { alert("Lütfen bir kategori seçiniz."); return; }
    
    // Create modunda en az 1 varyant zorunlu
    if (!isEditMode && variants.length === 0) { 
        alert("Lütfen en az bir adet varyant (Renk/Beden/Stok) ekleyiniz."); 
        return; 
    }

    try {
        setLoading(true);

        // Backend DTO formatına uygun obje hazırlığı
        const payload = {
            id: isEditMode ? id : undefined,
            name: formData.name,
            description: formData.description,
            price: Number(formData.price), // Backend decimal bekliyor
            categoryId: formData.categoryId,
            coverImage: formData.imageUrl,
            
            // UI varyant listesini Backend DTO listesine çeviriyoruz
            variants: variants.map(v => ({
                colorId: v.colorId,
                sizeId: v.sizeId,
                stockQuantity: v.stockQuantity
            }))
        };

      if (isEditMode && id) {
         await updateProduct(payload);
         alert("Ürün başarıyla güncellendi.");
         navigate("/admin/products");
      } else {
        const res = await createProduct(payload);
        if (res.success) {
          alert("✅ Ürün ve Varyantlar Başarıyla Eklendi!");
          navigate("/admin/products");
        } else {
            alert("Hata: " + res.message);
        }
      }
    } catch (error: any) {
      console.error("Kaydetme hatası:", error);
      const serverMsg = error.response?.data?.message || "Bir hata oluştu.";
      alert("Hata: " + serverMsg);
    } finally {
        setLoading(false);
    }
  };

  // --- RENDER ---
  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-xl rounded-2xl mt-10 mb-10">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-4">
        {isEditMode ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* TEMEL BİLGİLER */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Ürün Adı *</label>
                <input type="text" className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required
                 value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
                 placeholder="Örn: Slim Fit Gömlek"/>
            </div>
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Kategori *</label>
                <select className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white" 
                 value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})}>
                    <option value="">Seçiniz</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Fiyat (₺) *</label>
                <input type="number" className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required
                 value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} 
                 placeholder="0.00"/>
            </div>
            
            {/* RESİM YÜKLEME ALANI */}
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Ürün Görseli</label>
                <input type="file" onChange={handleImageChange} 
                       className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"/>
                
                {formData.imageUrl && (
                    <div className="mt-3">
                        <p className="text-xs text-gray-500 mb-1">Yüklenen Görsel:</p>
                        <img src={formData.imageUrl} className="h-24 w-24 object-cover rounded-lg border shadow-sm"/>
                    </div>
                )}
            </div>
        </div>

        <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Açıklama</label>
            <textarea className="w-full border p-3 rounded-lg h-24 focus:ring-2 focus:ring-blue-500 outline-none"
             value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} 
             placeholder="Ürün detayları, kumaş bilgisi vb."/>
        </div>

        {/* VARYANT BÖLÜMÜ - Hem yeni ürün hem düzenleme modunda göster */}
        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <div className="flex justify-between items-center mb-4">
                 <h3 className="font-bold text-gray-800 text-lg">📦 Stok ve Varyant Yönetimi</h3>
                 <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded border">
                   {isEditMode ? "Varyant ekleyebilir veya mevcut listeyi güncelleyebilirsiniz" : "Önce seçim yapıp 'Ekle'ye basınız"}
                 </span>
            </div>
            
            <div className="flex flex-col md:flex-row gap-4 items-end mb-4 bg-white p-4 rounded shadow-sm border">
                <div className="flex-1 w-full">
                    <label className="text-xs font-bold text-gray-500 mb-1 block uppercase">Renk</label>
                    <select className="w-full border p-2 rounded bg-gray-50 focus:bg-white" value={selectedColor} onChange={e => setSelectedColor(e.target.value)}>
                        <option value="">Seçiniz</option>
                        {colors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                <div className="flex-1 w-full">
                    <label className="text-xs font-bold text-gray-500 mb-1 block uppercase">Beden</label>
                    <select className="w-full border p-2 rounded bg-gray-50 focus:bg-white" value={selectedSize} onChange={e => setSelectedSize(e.target.value)}>
                        <option value="">Seçiniz</option>
                        {sizes.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
                <div className="w-full md:w-32">
                    <label className="text-xs font-bold text-gray-500 mb-1 block uppercase">Stok</label>
                    <input type="number" className="w-full border p-2 rounded bg-gray-50 focus:bg-white" placeholder="0" 
                     value={currentStock} onChange={e => setCurrentStock(e.target.value)} />
                </div>
                <button type="button" onClick={handleAddVariant} 
                        className="w-full md:w-auto bg-blue-600 text-white px-6 py-2 rounded font-bold hover:bg-blue-700 transition shadow-md active:transform active:scale-95">
                    + Ekle
                </button>
            </div>

            {/* Varyant Tablosu */}
            {variants.length > 0 ? (
                <div className="overflow-hidden rounded-lg border border-gray-200 shadow-sm">
                    <table className="w-full text-sm bg-white">
                        <thead className="bg-gray-100 border-b">
                            <tr>
                                <th className="p-3 text-left font-semibold text-gray-600">Renk</th>
                                <th className="p-3 text-left font-semibold text-gray-600">Beden</th>
                                <th className="p-3 text-left font-semibold text-gray-600">Stok</th>
                                <th className="p-3 text-right font-semibold text-gray-600">İşlem</th>
                            </tr>
                        </thead>
                        <tbody>
                            {variants.map((v, i) => (
                                <tr key={i} className="border-b last:border-0 hover:bg-blue-50 transition-colors">
                                    <td className="p-3 font-medium text-gray-800">{v.colorName}</td>
                                    <td className="p-3"><span className="bg-gray-200 px-2 py-1 rounded text-xs font-bold text-gray-700">{v.sizeName}</span></td>
                                    <td className="p-3 font-bold text-green-600">{v.stockQuantity} Adet</td>
                                    <td className="p-3 text-right">
                                        <button type="button" onClick={() => handleRemoveVariant(i)} className="text-red-500 hover:text-red-700 font-bold text-xs uppercase tracking-wider transition">Sil</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                    <p className="text-gray-500">
                      {isEditMode ? "Bu ürüne ait varyant bulunmuyor. Yukarıdan ekleyebilirsiniz." : "Henüz listeye varyant eklenmedi."}
                    </p>
                </div>
            )}
        </div>

        {/* AKSİYON BUTONLARI */}
        <div className="flex gap-4 pt-4 border-t mt-4">
            <button type="submit" disabled={loading} 
                    className="flex-1 bg-green-600 text-white py-3 rounded-lg font-bold shadow-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition transform hover:-translate-y-1">
                {loading ? "İşleniyor..." : (isEditMode ? "Güncellemeleri Kaydet" : "Ürünü Oluştur ve Yayınla")}
            </button>
            <button type="button" onClick={() => navigate("/admin/products")} 
                    className="px-8 py-3 bg-gray-100 rounded-lg font-bold text-gray-600 hover:bg-gray-200 transition border border-gray-300">
                İptal
            </button>
        </div>

      </form>
    </div>
  );
}
