import { useEffect, useState } from "react";
import {
  getAllCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  toggleCouponActive,
  assignCouponToUsers,
  type Coupon,
  type CreateCouponDto,
  type UpdateCouponDto
} from "../../services/couponService";
import api from "../../services/api";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Kullanıcılar
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [showUserSelector, setShowUserSelector] = useState(false);

  // Ayrı modal için kullanıcı atama
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assigningCouponId, setAssigningCouponId] = useState<string | null>(null);
  const [assignUserIds, setAssignUserIds] = useState<string[]>([]);

  const emptyForm: CreateCouponDto = {
    code: "",
    description: "",
    discountType: 1,
    discountValue: 0,
    minimumOrderAmount: null,
    maximumDiscountAmount: null,
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    usageLimit: null,
    usageLimitPerUser: null,
    isPublic: true
  };

  const [formData, setFormData] = useState<CreateCouponDto & { isActive?: boolean }>(emptyForm);

  useEffect(() => {
    loadCoupons();
    loadUsers();
  }, []);

  const loadCoupons = async () => {
    try {
      const res = await getAllCoupons();
      if (res.success && res.data) {
        setCoupons(res.data);
      }
    } catch (err) {
      console.error("Kuponlar yüklenemedi:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await api.get("/auth/users");
      if (res.data.success && res.data.data) {
        setUsers(res.data.data);
      }
    } catch (err) {
      console.error("Kullanıcılar yüklenemedi:", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleEdit = (coupon: Coupon) => {
    setEditingId(coupon.id);
    setFormData({
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minimumOrderAmount: coupon.minimumOrderAmount,
      maximumDiscountAmount: coupon.maximumDiscountAmount,
      startDate: coupon.startDate.split("T")[0],
      endDate: coupon.endDate.split("T")[0],
      usageLimit: coupon.usageLimit,
      usageLimitPerUser: coupon.usageLimitPerUser,
      isPublic: coupon.isPublic,
      isActive: coupon.isActive
    });
    setSelectedUserIds([]);
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (editingId) {
        const updateDto: UpdateCouponDto = {
          ...formData,
          isActive: formData.isActive ?? true
        };
        const res = await updateCoupon(editingId, updateDto);
        if (res.success && res.data) {
          // Kullanıcı seçildiyse ata
          if (selectedUserIds.length > 0) {
            await assignCouponToUsers(editingId, selectedUserIds);
          }
          loadCoupons();
          closeForm();
        } else {
          setError(res.message || "Kupon güncellenemedi.");
        }
      } else {
        const res = await createCoupon(formData);
        if (res.success && res.data) {
          // Kullanıcı seçildiyse ata
          if (selectedUserIds.length > 0) {
            await assignCouponToUsers(res.data.id, selectedUserIds);
          }
          loadCoupons();
          closeForm();
        } else {
          setError(res.message || "Kupon oluşturulamadı.");
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Bir hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu kuponu silmek istediğinize emin misiniz?")) return;

    try {
      const res = await deleteCoupon(id);
      if (res.success) {
        setCoupons(coupons.filter(c => c.id !== id));
      }
    } catch (err) {
      console.error("Silme hatası:", err);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await toggleCouponActive(id);
      if (res.success) {
        setCoupons(coupons.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c));
      }
    } catch (err) {
      console.error("Toggle hatası:", err);
    }
  };

  const openAssignModal = (couponId: string) => {
    setAssigningCouponId(couponId);
    setAssignUserIds([]);
    setUserSearch("");
    setShowAssignModal(true);
  };

  const handleAssignUsers = async () => {
    if (!assigningCouponId || assignUserIds.length === 0) return;

    try {
      const res = await assignCouponToUsers(assigningCouponId, assignUserIds);
      if (res.success) {
        setShowAssignModal(false);
        loadCoupons();
      }
    } catch (err) {
      console.error("Atama hatası:", err);
    }
  };

  const toggleUserSelection = (userId: string) => {
    setSelectedUserIds(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const toggleAssignUserSelection = (userId: string) => {
    setAssignUserIds(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
    setSelectedUserIds([]);
    setUserSearch("");
    setShowUserSelector(false);
    setError("");
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("tr-TR");
  };

  const getDiscountText = (coupon: Coupon) => {
    switch (coupon.discountType) {
      case 1: return `%${coupon.discountValue}`;
      case 2: return `${coupon.discountValue} TL`;
      case 3: return "Ücretsiz Kargo";
      default: return "-";
    }
  };

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    `${user.firstName} ${user.lastName}`.toLowerCase().includes(userSearch.toLowerCase())
  );

  if (loading) return <div className="p-6 text-center">Yükleniyor...</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Kupon Yönetimi</h1>
          <p className="text-gray-500 mt-1">Toplam {coupons.length} kupon</p>
        </div>
        <button
          onClick={() => showForm ? closeForm() : setShowForm(true)}
          className="bg-black text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-800 transition"
        >
          {showForm ? "İptal" : "+ Yeni Kupon"}
        </button>
      </div>

      {/* Kupon Formu */}
      {showForm && (
        <div className="bg-white rounded-xl border p-6 mb-6">
          <h2 className="text-lg font-bold mb-4">
            {editingId ? "Kuponu Düzenle" : "Yeni Kupon Oluştur"}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Kupon Kodu */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kupon Kodu *</label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="HOSGELDIN"
                  className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-black"
                  required
                />
              </div>

              {/* Açıklama */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Hoşgeldin indirimi"
                  className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              {/* İndirim Türü */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">İndirim Türü *</label>
                <select
                  value={formData.discountType}
                  onChange={(e) => setFormData({ ...formData, discountType: Number(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-black"
                >
                  <option value={1}>Yüzde İndirim (%)</option>
                  <option value={2}>Sabit Tutar (TL)</option>
                  <option value={3}>Ücretsiz Kargo</option>
                </select>
              </div>

              {/* İndirim Değeri */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {formData.discountType === 3 ? "İndirim Değeri (Gerekli Değil)" : "İndirim Değeri *"}
                </label>
                <input
                  type="number"
                  value={formData.discountValue}
                  onChange={(e) => setFormData({ ...formData, discountValue: Number(e.target.value) })}
                  placeholder={formData.discountType === 1 ? "10" : "50"}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-black"
                  disabled={formData.discountType === 3}
                  required={formData.discountType !== 3}
                />
              </div>

              {/* Minimum Sepet Tutarı */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Sepet Tutarı (TL)</label>
                <input
                  type="number"
                  value={formData.minimumOrderAmount || ""}
                  onChange={(e) => setFormData({ ...formData, minimumOrderAmount: e.target.value ? Number(e.target.value) : null })}
                  placeholder="Boş = Limit yok"
                  className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              {/* Maksimum İndirim */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Maksimum İndirim (TL)</label>
                <input
                  type="number"
                  value={formData.maximumDiscountAmount || ""}
                  onChange={(e) => setFormData({ ...formData, maximumDiscountAmount: e.target.value ? Number(e.target.value) : null })}
                  placeholder="Boş = Limit yok"
                  className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-black"
                  disabled={formData.discountType !== 1}
                />
              </div>

              {/* Başlangıç Tarihi */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Başlangıç Tarihi *</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-black"
                  required
                />
              </div>

              {/* Bitiş Tarihi */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bitiş Tarihi *</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-black"
                  required
                />
              </div>

              {/* Toplam Kullanım Limiti */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Toplam Kullanım Limiti</label>
                <input
                  type="number"
                  value={formData.usageLimit || ""}
                  onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value ? Number(e.target.value) : null })}
                  placeholder="Boş = Sınırsız"
                  className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              {/* Kullanıcı Başına Limit */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kullanıcı Başına Limit</label>
                <input
                  type="number"
                  value={formData.usageLimitPerUser || ""}
                  onChange={(e) => setFormData({ ...formData, usageLimitPerUser: e.target.value ? Number(e.target.value) : null })}
                  placeholder="Boş = Sınırsız"
                  className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              {/* Herkese Açık */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={formData.isPublic}
                  onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="isPublic" className="text-sm font-medium text-gray-700">
                  Herkese Açık (Kapalıysa sadece atanan kullanıcılar kullanabilir)
                </label>
              </div>

              {/* Düzenleme modunda Aktiflik durumu */}
              {editingId && (
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive ?? true}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label htmlFor="isActive" className="text-sm font-medium text-gray-700">Aktif</label>
                </div>
              )}
            </div>

            {/* Kullanıcı Seçimi */}
            <div className="mt-6 border-t pt-4">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Kullanıcılara Ata (Opsiyonel)
                </label>
                <button
                  type="button"
                  onClick={() => setShowUserSelector(!showUserSelector)}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  {showUserSelector ? "Gizle" : "Kullanıcı Seç"}
                </button>
              </div>
              
              {selectedUserIds.length > 0 && (
                <p className="text-sm text-green-600 mb-2">
                  {selectedUserIds.length} kullanıcı seçildi
                </p>
              )}

              {showUserSelector && (
                <div className="border rounded-lg p-3 bg-gray-50">
                  <input
                    type="text"
                    placeholder="E-posta veya isim ara..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 mb-3 focus:outline-none focus:ring-2 focus:ring-black"
                  />
                  
                  <div className="max-h-48 overflow-y-auto border rounded-lg bg-white">
                    {loadingUsers ? (
                      <p className="p-3 text-center text-gray-500">Yükleniyor...</p>
                    ) : filteredUsers.length === 0 ? (
                      <p className="p-3 text-center text-gray-500">Kullanıcı bulunamadı</p>
                    ) : (
                      filteredUsers.map(user => (
                        <label
                          key={user.id}
                          className="flex items-center gap-3 p-2 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                        >
                          <input
                            type="checkbox"
                            checked={selectedUserIds.includes(user.id)}
                            onChange={() => toggleUserSelection(user.id)}
                            className="w-4 h-4"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{user.firstName} {user.lastName}</p>
                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                          </div>
                        </label>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg mt-4 text-sm">
                {error}
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className={`px-6 py-2 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition ${
                  submitting ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {submitting ? "Kaydediliyor..." : editingId ? "Güncelle" : "Kupon Oluştur"}
              </button>
              <button
                type="button"
                onClick={closeForm}
                className="px-6 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition"
              >
                İptal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Kupon Listesi */}
      {coupons.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border">
          <p className="text-gray-500">Henüz kupon oluşturulmamış.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Kod</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">İndirim</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Erişim</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Tarih</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Kullanım</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Durum</th>
                <th className="text-right px-6 py-3 text-sm font-medium text-gray-500">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {coupons.map((coupon) => (
                coupon && (
                  <tr key={coupon.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-black">{coupon.code}</span>
                      {coupon.description && (
                        <p className="text-sm text-gray-500">{coupon.description}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium">{getDiscountText(coupon)}</span>
                      {coupon.minimumOrderAmount && (
                        <p className="text-xs text-gray-500">Min: {coupon.minimumOrderAmount} TL</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium inline-block w-fit ${
                          coupon.isPublic ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
                        }`}>
                          {coupon.isPublic ? "Herkese Açık" : "Özel"}
                        </span>
                        {coupon.assignedUserCount > 0 && (
                          <span className="text-xs text-gray-500">
                            {coupon.assignedUserCount} kullanıcı
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {formatDate(coupon.startDate)} - {formatDate(coupon.endDate)}
                    </td>
                    <td className="px-6 py-4">
                      {coupon.usedCount} / {coupon.usageLimit || "∞"}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        coupon.isValid
                          ? "bg-green-100 text-green-700"
                          : coupon.isActive
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-gray-100 text-gray-700"
                      }`}>
                        {coupon.isValid ? "Aktif" : coupon.isActive ? "Tarih Dışı" : "Pasif"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 flex-wrap">
                        <button
                          onClick={() => openAssignModal(coupon.id)}
                          className="px-3 py-1 bg-purple-100 text-purple-700 rounded text-sm font-medium hover:bg-purple-200"
                        >
                          +Kullanıcı
                        </button>
                        <button
                          onClick={() => handleEdit(coupon)}
                          className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm font-medium hover:bg-blue-200"
                        >
                          Düzenle
                        </button>
                        <button
                          onClick={() => handleToggle(coupon.id)}
                          className={`px-3 py-1 rounded text-sm font-medium ${
                            coupon.isActive
                              ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                              : "bg-green-100 text-green-700 hover:bg-green-200"
                          }`}
                        >
                          {coupon.isActive ? "Pasif" : "Aktif"}
                        </button>
                        <button
                          onClick={() => handleDelete(coupon.id)}
                          className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm font-medium hover:bg-red-200"
                        >
                          Sil
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Kullanıcı Atama Modal (Mevcut kuponlara sonradan atama için) */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
            <h2 className="text-lg font-bold mb-4">Kullanıcılara Kupon Ata</h2>
            
            <input
              type="text"
              placeholder="E-posta veya isim ara..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-2 mb-4 focus:outline-none focus:ring-2 focus:ring-black"
            />

            <div className="flex-1 overflow-y-auto border rounded-lg mb-4">
              {loadingUsers ? (
                <div className="p-4 text-center text-gray-500">Yükleniyor...</div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-4 text-center text-gray-500">Kullanıcı bulunamadı</div>
              ) : (
                <div className="divide-y">
                  {filteredUsers.map(user => (
                    <label
                      key={user.id}
                      className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={assignUserIds.includes(user.id)}
                        onChange={() => toggleAssignUserSelection(user.id)}
                        className="w-4 h-4"
                      />
                      <div>
                        <p className="font-medium">{user.firstName} {user.lastName}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">
                {assignUserIds.length} kullanıcı seçildi
              </span>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowAssignModal(false);
                    setAssignUserIds([]);
                    setUserSearch("");
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                >
                  İptal
                </button>
                <button
                  onClick={handleAssignUsers}
                  disabled={assignUserIds.length === 0}
                  className={`px-4 py-2 bg-black text-white rounded-lg font-medium hover:bg-gray-800 ${
                    assignUserIds.length === 0 ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  Ata
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}