import { useEffect, useState } from "react";
import { getColors, createColor, updateColor, deleteColor, type Color } from "../../services/colorService";

export default function ColorsPage() {
  const [colors, setColors] = useState<Color[]>([]);
  // Form State'leri
  const [name, setName] = useState("");
  const [hexCode, setHexCode] = useState("#000000");
  const [editId, setEditId] = useState<string | null>(null); // Düzenleme modu için ID
  
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const res = await getColors();
    if (res.success) setColors(res.data);
  };

  const handleEditClick = (c: Color) => {
    setName(c.name);
    setHexCode(c.hexCode);
    setEditId(c.id);
  };

  const handleCancel = () => {
    setName("");
    setHexCode("#000000");
    setEditId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    setLoading(true);
    try {
      let res;
      if (editId) {
         // GÜNCELLEME
         res = await updateColor({ id: editId, name, hexCode });
      } else {
         // YENİ EKLEME
         res = await createColor({ name, hexCode });
      }

      if (res.success) {
        handleCancel(); // Formu temizle
        loadData();     // Listeyi yenile
      } else {
        alert("Hata: " + res.message);
      }
    } catch(err) { console.error(err); } 
    finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if(confirm("Bu rengi silmek istediğinize emin misiniz?")) {
        await deleteColor(id);
        loadData();
    }
  };

  return (
    <div className="p-6 md:p-10">
      <h1 className="text-3xl font-black text-gray-800 mb-8">Renk Yönetimi</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* FORM ALANI */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 h-fit">
            <h2 className="text-xl font-bold mb-6 text-gray-900">
                {editId ? "Rengi Düzenle" : "Yeni Renk Ekle"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Renk Adı</label>
                    <input 
                        type="text" 
                        value={name} 
                        onChange={e=>setName(e.target.value)} 
                        className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-black focus:outline-none transition" 
                        placeholder="Örn: Gece Mavisi" 
                        required 
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Renk Kodu</label>
                    <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-xl border border-gray-200">
                        <input 
                            type="color" 
                            value={hexCode} 
                            onChange={e=>setHexCode(e.target.value)} 
                            className="h-10 w-12 cursor-pointer bg-transparent border-0 p-0" 
                        />
                        <span className="font-mono text-gray-600 uppercase">{hexCode}</span>
                    </div>
                </div>
                
                <div className="flex gap-2">
                    <button 
                        disabled={loading} 
                        className={`flex-1 text-white py-4 rounded-xl font-bold transition shadow-lg disabled:opacity-50 ${editId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-black hover:bg-gray-800'}`}
                    >
                        {loading ? "İşleniyor..." : (editId ? "Güncelle" : "Kaydet")}
                    </button>
                    
                    {editId && (
                        <button type="button" onClick={handleCancel} className="px-4 bg-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-300">
                            İptal
                        </button>
                    )}
                </div>
            </form>
        </div>

        {/* LİSTE ALANI */}
        <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-900">Mevcut Renkler</h2>
             </div>
             
             {colors.length === 0 ? (
                 <div className="p-10 text-center text-gray-400 italic">Henüz renk eklenmemiş.</div>
             ) : (
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase">
                        <tr>
                            <th className="p-4">Önizleme</th>
                            <th className="p-4">Renk Adı</th>
                            <th className="p-4 text-right">İşlem</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {colors.map(c => (
                            <tr key={c.id} className="hover:bg-gray-50 transition">
                                <td className="p-4">
                                    <div className="w-10 h-10 rounded-full border border-gray-200 shadow-sm" style={{backgroundColor: c.hexCode}}></div>
                                </td>
                                <td className="p-4 font-bold text-gray-800">{c.name}</td>
                                <td className="p-4 text-right space-x-2">
                                    <button 
                                        onClick={() => handleEditClick(c)} 
                                        className="text-blue-500 hover:text-blue-700 text-sm font-bold px-3 py-1 bg-blue-50 rounded-lg hover:bg-blue-100 transition"
                                    >
                                        Düzenle
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(c.id)} 
                                        className="text-red-500 hover:text-red-700 text-sm font-bold px-3 py-1 bg-red-50 rounded-lg hover:bg-red-100 transition"
                                    >
                                        Sil
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             )}
        </div>
      </div>
    </div>
  );
}