import { useEffect, useState } from "react";
import { getSizes, createSize, updateSize, deleteSize, type Size } from "../../services/sizeService";

export default function SizesPage() {
  const [sizes, setSizes] = useState<Size[]>([]);
  const [name, setName] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
        const res = await getSizes();
        if (res.success) setSizes(res.data);
    } catch (error) {
        console.error("Veri yüklenemedi", error);
    }
  };

  const handleEditClick = (s: Size) => {
    setName(s.name);
    setEditId(s.id);
  };

  const handleCancel = () => {
    setName("");
    setEditId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      let res;
      if (editId) {
        res = await updateSize({ id: editId, name });
      } else {
        res = await createSize(name);
      }

      if (res.success) {
        handleCancel();
        loadData();
      } else {
        alert(res.message);
      }
    } catch(err) { 
        alert("Bir hata oluştu.");
    } 
    finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if(confirm("Silmek istiyor musunuz?")) {
        try {
            await deleteSize(id);
            loadData();
        } catch (error) {
            alert("Silinemedi.");
        }
    }
  };

  return (
    <div className="p-6 md:p-10">
      <h1 className="text-3xl font-black text-gray-800 mb-8">Beden Yönetimi</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* FORM */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 h-fit">
            <h2 className="text-xl font-bold mb-6 text-gray-900">
                {editId ? "Bedeni Düzenle" : "Yeni Beden Ekle"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Beden Etiketi</label>
                    <input 
                        type="text" 
                        value={name} 
                        onChange={e=>setName(e.target.value)} 
                        className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-black focus:outline-none transition" 
                        placeholder="Örn: Small, 42, XL" 
                        required 
                    />
                </div>
                
                <div className="flex gap-2">
                    <button 
                        disabled={loading} 
                        className={`flex-1 text-white py-4 rounded-xl font-bold transition shadow-lg disabled:opacity-50 ${editId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-black hover:bg-gray-800'}`}
                    >
                        {loading ? "..." : (editId ? "Güncelle" : "Kaydet")}
                    </button>

                    {editId && (
                        <button type="button" onClick={handleCancel} className="px-4 bg-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-300">
                            İptal
                        </button>
                    )}
                </div>
            </form>
        </div>

        {/* LİSTE */}
        <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
             <h2 className="text-xl font-bold text-gray-900 mb-6">Tanımlı Bedenler</h2>
             
             {sizes.length === 0 ? (
                 <div className="text-center text-gray-400 italic">Henüz beden eklenmemiş.</div>
             ) : (
                <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
                    {sizes.map(s => (
                        <div key={s.id} className="relative group bg-gray-50 border border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center hover:shadow-md transition">
                            <span className="font-black text-2xl text-gray-800 mb-2">{s.name}</span>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition">
                                <button onClick={() => handleEditClick(s)} className="text-blue-500 text-xs font-bold hover:underline">Düzenle</button>
                                <span className="text-gray-300">|</span>
                                <button onClick={() => handleDelete(s.id)} className="text-red-500 text-xs font-bold hover:underline">Sil</button>
                            </div>
                        </div>
                    ))}
                </div>
             )}
        </div>
      </div>
    </div>
  );
}