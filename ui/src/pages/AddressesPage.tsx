import { useEffect, useState } from "react";
import { 
  getAddresses, 
  createAddress, 
  updateAddress, 
  deleteAddress,
  type Address 
} from "../services/addressService";
import { getCities, getDistricts, type City, type District } from "../services/locationService";

const addressTypes = [
  { value: 1, label: "Teslimat Adresi" },
  { value: 2, label: "Fatura Adresi" },
  { value: 3, label: "Her İkisi" },
];

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Dropdown data
  const [cities, setCities] = useState<City[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [loadingDistricts, setLoadingDistricts] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [cityId, setCityId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [addressType, setAddressType] = useState(3);

  useEffect(() => {
    loadAddresses();
    loadCities();
  }, []);

  useEffect(() => {
    if (cityId) {
      loadDistricts(cityId);
    } else {
      setDistricts([]);
      setDistrictId("");
    }
  }, [cityId]);

  const loadAddresses = async () => {
    try {
      const data = await getAddresses();
      setAddresses(data);
    } catch (err) {
      console.error("Adres yükleme hatası:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadCities = async () => {
    try {
      const data = await getCities();
      setCities(data);
    } catch (err) {
      console.error("Şehir yükleme hatası:", err);
    }
  };

  const loadDistricts = async (selectedCityId: string) => {
    setLoadingDistricts(true);
    try {
      const data = await getDistricts(selectedCityId);
      setDistricts(data);
    } catch (err) {
      console.error("İlçe yükleme hatası:", err);
    } finally {
      setLoadingDistricts(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setCityId("");
    setDistrictId("");
    setFullAddress("");
    setZipCode("");
    setAddressType(3);
    setDistricts([]);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      title,
      cityId,
      districtId,
      fullAddress,
      zipCode,
      type: addressType,
    };

    try {
      if (editingId) {
        await updateAddress(editingId, payload);
      } else {
        await createAddress(payload);
      }
      resetForm();
      loadAddresses();
    } catch (err) {
      console.error("Adres kaydetme hatası:", err);
      alert("Bir hata oluştu.");
    }
  };

  const handleEdit = async (address: Address) => {
    setTitle(address.title);
    setCityId(address.cityId);
    setFullAddress(address.fullAddress);
    setZipCode(address.zipCode || "");
    setAddressType(address.type);
    setEditingId(address.id);
    setShowForm(true);

    try {
      const data = await getDistricts(address.cityId);
      setDistricts(data);
      setDistrictId(address.districtId);
    } catch (err) {
      console.error("İlçe yükleme hatası:", err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu adresi silmek istediğinize emin misiniz?")) return;

    try {
      await deleteAddress(id);
      loadAddresses();
    } catch (err) {
      console.error("Adres silme hatası:", err);
      alert("Silme işlemi başarısız.");
    }
  };

  const getAddressTypeLabel = (type: number) => {
    return addressTypes.find((t) => t.value === type)?.label || "";
  };

  if (loading) return <div className="text-center py-20">Yükleniyor...</div>;

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-black text-gray-900">ADRESLERİM</h1>
          <button
            onClick={() => setShowForm(true)}
            className="bg-black text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition"
          >
            + Yeni Adres
          </button>
        </div>

        {addresses.length === 0 && !showForm ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
            <p className="text-gray-500 mb-4">Henüz kayıtlı adresiniz yok.</p>
            <button
              onClick={() => setShowForm(true)}
              className="inline-block bg-black text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition"
            >
              İlk Adresini Ekle
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {addresses.map((address) => (
              <div
                key={address.id}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-lg text-gray-900">
                        {address.title}
                      </h3>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                        {getAddressTypeLabel(address.type)}
                      </span>
                    </div>
                    <p className="text-gray-600 mt-1">{address.fullAddress}</p>
                    <p className="text-gray-500 text-sm mt-1">
                      {address.districtName} / {address.cityName}
                      {address.zipCode && ` - ${address.zipCode}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(address)}
                      className="text-blue-600 hover:bg-blue-50 px-3 py-1 rounded-lg text-sm font-medium transition"
                    >
                      Düzenle
                    </button>
                    <button
                      onClick={() => handleDelete(address.id)}
                      className="text-red-600 hover:bg-red-50 px-3 py-1 rounded-lg text-sm font-medium transition"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50" onClick={resetForm}></div>
            <div className="relative bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-black text-gray-900 mb-6">
                {editingId ? "Adresi Düzenle" : "Yeni Adres Ekle"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">
                    Adres Başlığı
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ev, İş, vb."
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">
                    Adres Tipi
                  </label>
                  <select
                    value={addressType}
                    onChange={(e) => setAddressType(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  >
                    {addressTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      İl
                    </label>
                    <select
                      value={cityId}
                      onChange={(e) => {
                        setCityId(e.target.value);
                        setDistrictId("");
                      }}
                      className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-black"
                      required
                    >
                      <option value="">Seçiniz</option>
                      {cities.map((city) => (
                        <option key={city.id} value={city.id}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      İlçe
                    </label>
                    <select
                      value={districtId}
                      onChange={(e) => setDistrictId(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-black disabled:bg-gray-100"
                      required
                      disabled={!cityId || loadingDistricts}
                    >
                      <option value="">
                        {loadingDistricts ? "Yükleniyor..." : "Seçiniz"}
                      </option>
                      {districts.map((district) => (
                        <option key={district.id} value={district.id}>
                          {district.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">
                    Açık Adres
                  </label>
                  <textarea
                    value={fullAddress}
                    onChange={(e) => setFullAddress(e.target.value)}
                    placeholder="Mahalle, sokak, bina no, daire no..."
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-black resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">
                    Posta Kodu (Opsiyonel)
                  </label>
                  <input
                    type="text"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="34000"
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transition"
                  >
                    {editingId ? "Güncelle" : "Kaydet"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}