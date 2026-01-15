import { useEffect, useState } from "react";
import { getCategories, createCategory, updateCategory, deleteCategory, type Category } from "../../services/categoryService";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Form State'leri
  const [name, setName] = useState("");
  const [selectedParentId, setSelectedParentId] = useState<string>(""); 
  const [editId, setEditId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
        const res = await getCategories();
        if (res.success) setCategories(res.data);
    } catch (error) {
        console.error("Hata:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      let res;
      // Boş string gelirse null gönderiyoruz (Backend null istiyor)
      const parentIdToSend = selectedParentId === "" ? null : selectedParentId;

      if (editId) {
        res = await updateCategory({ id: editId, name, parentId: parentIdToSend });
      } else {
        res = await createCategory(name, parentIdToSend);
      }

      if (res.success) {
        resetForm();
        loadData();
      } else {
        alert(res.message);
      }
    } catch (err) {
      alert("Bir işlem hatası oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if(confirm("Silmek istediğine emin misin?")) {
        try {
            const res = await deleteCategory(id);
            if (res.success) loadData();
            else alert(res.message);
        } catch (error) {
            alert("Silinemedi.");
        }
    }
  };

  const handleEdit = (cat: Category) => {
    setEditId(cat.id);
    setName(cat.name);
    setSelectedParentId(cat.parentId || ""); 
  };

  const resetForm = () => {
    setName("");
    setSelectedParentId("");
    setEditId(null);
  };

  // --- RECURSIVE (ÖZYİNELEMELİ) LİSTELEME FONKSİYONU ---
  // Bu fonksiyon kendi kendini çağırarak sonsuz derinlik oluşturur.
  const renderCategoryItem = (category: Category, level: number) => {
      // Bu kategorinin çocuklarını bul
      const children = categories.filter(c => c.parentId === category.id);

      return (
          <div key={category.id}>
              {/* KATEGORİ SATIRI */}
              <div 
                  className={`flex justify-between items-center p-3 border-b border-gray-100 hover:bg-gray-50 transition`}
                  style={{ paddingLeft: `${level * 20 + 12}px` }} // Her seviyede 20px içeri gir
              >
                  <div className="flex items-center">
                      {/* Seviye simgesi */}
                      {level > 0 && <span className="text-gray-300 mr-2">↳</span>}
                      
                      {/* Ana kategoriler kalın, altlar normal */}
                      <span className={`${level === 0 ? 'font-bold text-gray-800' : 'text-gray-600'}`}>
                          {category.name}
                      </span>
                  </div>

                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 md:opacity-100 transition">
                      <button onClick={() => handleEdit(category)} className="text-blue-500 text-xs font-bold hover:underline">Düzenle</button>
                      <span className="text-gray-300">|</span>
                      <button onClick={() => handleDelete(category.id)} className="text-red-500 text-xs font-bold hover:underline">Sil</button>
                  </div>
              </div>

              {/* ÇOCUKLARI VARSA ONLARI DA YAZDIR (RECURSION) */}
              {children.map(child => renderCategoryItem(child, level + 1))}
          </div>
      );
  };

  // --- DROPDOWN İÇİN DÜZ LİSTE HAZIRLAMA ---
  // Select kutusunda da ağaç yapısı gibi görünmesi için listeyi sıralıyoruz.
  const getSortedOptions = (parentId: string | null = null, level: number = 0): { cat: Category, level: number }[] => {
      const children = categories.filter(c => c.parentId === parentId);
      let result: { cat: Category, level: number }[] = [];
      
      children.forEach(child => {
          result.push({ cat: child, level }); // Kendisi
          result = [...result, ...getSortedOptions(child.id, level + 1)]; // Altındakiler
      });
      
      return result;
  };

  const sortedCategories = getSortedOptions(null);

  // Sadece en tepedeki kategorileri bul (Recursion başlangıç noktası)
  const rootCategories = categories.filter(c => !c.parentId);

  return (
    <div className="p-6 md:p-10">
      <h1 className="text-3xl font-black text-gray-800 mb-8">Kategori Ağacı</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* FORM ALANI */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 h-fit sticky top-6">
            <h2 className="text-xl font-bold mb-6 text-gray-900">
                {editId ? "Düzenle" : "Ekle"}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Adı</label>
                    <input 
                        type="text" value={name} onChange={e => setName(e.target.value)} 
                        className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-black focus:outline-none" 
                        required 
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Üst Kategori</label>
                    <select 
                        value={selectedParentId} onChange={e => setSelectedParentId(e.target.value)} 
                        className="w-full border border-gray-300 p-3 rounded-xl bg-white focus:ring-2 focus:ring-black focus:outline-none"
                    >
                        <option value="">-- Ana Kategori --</option>
                        {/* Hiyerarşik Sıralı Liste */}
                        {sortedCategories.map(item => (
                            item.cat.id !== editId && (
                                <option key={item.cat.id} value={item.cat.id}>
                                    {/* Boşluk bırakarak hiyerarşiyi gösteriyoruz */}
                                    {'\u00A0'.repeat(item.level * 4)} 
                                    {item.level > 0 ? '↳ ' : ''}
                                    {item.cat.name}
                                </option>
                            )
                        ))}
                    </select>
                </div>
                
                <div className="flex gap-2">
                    <button disabled={loading} className={`flex-1 text-white py-4 rounded-xl font-bold transition ${editId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-black hover:bg-gray-800'}`}>
                        {loading ? "..." : (editId ? "Güncelle" : "Kaydet")}
                    </button>
                    {editId && <button type="button" onClick={resetForm} className="px-4 bg-gray-200 rounded-xl font-bold text-gray-600">İptal</button>}
                </div>
            </form>
        </div>

        {/* LİSTE ALANI */}
        <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="bg-gray-50 p-4 border-b border-gray-200">
                 <h2 className="text-xl font-bold text-gray-900">Kategori Yapısı</h2>
             </div>
             
             <div className="divide-y divide-gray-100">
                {rootCategories.length === 0 ? (
                    <div className="p-8 text-center text-gray-400">Henüz kategori yok.</div>
                ) : (
                    // Sadece en tepedekileri çağırıyoruz, gerisini onlar hallediyor
                    rootCategories.map(root => renderCategoryItem(root, 0))
                )}
             </div>
        </div>

      </div>
    </div>
  );
}