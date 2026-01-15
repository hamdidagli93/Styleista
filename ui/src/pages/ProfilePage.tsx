import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { 
  getProfile, 
  updateProfile, 
  changePassword,
  type ProfileResponse 
} from "../services/authService";

export default function ProfilePage() {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();

  // Profile state
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Edit profile state
  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Change password state
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    loadProfile();
  }, [isAuthenticated, navigate]);

  const loadProfile = async () => {
    setLoading(true);
    const response = await getProfile();
    if (response.success) {
      setProfile(response.data);
      setFirstName(response.data.firstName);
      setLastName(response.data.lastName);
    }
    setLoading(false);
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Cancel - reset to original values
      setFirstName(profile?.firstName || "");
      setLastName(profile?.lastName || "");
    }
    setIsEditing(!isEditing);
    setProfileMessage(null);
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMessage(null);

    const response = await updateProfile({ firstName, lastName });
    
    if (response.success) {
      setProfileMessage({ type: "success", text: "Profil başarıyla güncellendi." });
      setProfile(prev => prev ? { ...prev, firstName, lastName } : null);
      setIsEditing(false);
    } else {
      setProfileMessage({ type: "error", text: response.message });
    }
    setProfileSaving(false);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: "error", text: "Yeni şifreler eşleşmiyor." });
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMessage({ type: "error", text: "Yeni şifre en az 6 karakter olmalıdır." });
      return;
    }

    setPasswordSaving(true);
    const response = await changePassword({ currentPassword, newPassword });

    if (response.success) {
      setPasswordMessage({ type: "success", text: "Şifre başarıyla değiştirildi." });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordForm(false);
    } else {
      setPasswordMessage({ type: "error", text: response.message });
    }
    setPasswordSaving(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("tr-TR", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-light tracking-wide">Hesabım</h1>
          <p className="text-gray-500 mt-2">Profil bilgilerinizi görüntüleyin ve düzenleyin</p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Profile Header */}
          <div className="bg-black text-white p-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-2xl font-medium">
                  {profile?.firstName?.charAt(0)}{profile?.lastName?.charAt(0)}
                </span>
              </div>
              <div>
                <h2 className="text-xl font-medium">{profile?.firstName} {profile?.lastName}</h2>
                <p className="text-white/70 text-sm">{profile?.email}</p>
              </div>
            </div>
          </div>

          {/* Profile Details */}
          <div className="p-6">
            {/* Info Grid */}
            <div className="mb-6">
              <span className="text-xs text-gray-400 uppercase tracking-wider">Üyelik Tarihi</span>
              <p className="text-gray-800 mt-1">{profile?.createdDate && formatDate(profile.createdDate)}</p>
            </div>

            <hr className="border-gray-100 my-6" />

            {/* Edit Profile Section */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900">Kişisel Bilgiler</h3>
                <button
                  onClick={handleEditToggle}
                  className={`px-4 py-1.5 text-sm font-medium rounded-lg transition ${
                    isEditing 
                      ? "bg-gray-100 text-gray-600 hover:bg-gray-200" 
                      : "bg-black text-white hover:bg-gray-800"
                  }`}
                >
                  {isEditing ? "İptal" : "Düzenle"}
                </button>
              </div>

              {profileMessage && (
                <div className={`p-3 rounded-lg mb-4 text-sm ${
                  profileMessage.type === "success" 
                    ? "bg-green-50 text-green-700 border border-green-200" 
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}>
                  {profileMessage.text}
                </div>
              )}

              {isEditing ? (
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Ad</label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:border-black transition"
                      required
                      maxLength={50}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Soyad</label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:border-black transition"
                      required
                      maxLength={50}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">E-posta</label>
                    <input
                      type="email"
                      value={profile?.email || ""}
                      disabled
                      className="w-full border border-gray-100 rounded-lg px-4 py-2.5 bg-gray-50 text-gray-500 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-400 mt-1">E-posta adresi değiştirilemez</p>
                  </div>
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="w-full bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition disabled:opacity-50"
                  >
                    {profileSaving ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
                  </button>
                </form>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-between py-2">
                    <span className="text-gray-500">Ad</span>
                    <span className="text-gray-900">{profile?.firstName}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-500">Soyad</span>
                    <span className="text-gray-900">{profile?.lastName}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-500">E-posta</span>
                    <span className="text-gray-900">{profile?.email}</span>
                  </div>
                </div>
              )}
            </div>

            <hr className="border-gray-100 my-6" />

            {/* Change Password Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900">Şifre</h3>
                <button
                  onClick={() => {
                    setShowPasswordForm(!showPasswordForm);
                    setPasswordMessage(null);
                    setCurrentPassword("");
                    setNewPassword("");
                    setConfirmPassword("");
                  }}
                  className={`px-4 py-1.5 text-sm font-medium rounded-lg transition ${
                    showPasswordForm 
                      ? "bg-gray-100 text-gray-600 hover:bg-gray-200" 
                      : "bg-black text-white hover:bg-gray-800"
                  }`}
                >
                  {showPasswordForm ? "İptal" : "Şifre Değiştir"}
                </button>
              </div>

              {passwordMessage && (
                <div className={`p-3 rounded-lg mb-4 text-sm ${
                  passwordMessage.type === "success" 
                    ? "bg-green-50 text-green-700 border border-green-200" 
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}>
                  {passwordMessage.text}
                </div>
              )}

              {showPasswordForm ? (
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Mevcut Şifre</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:border-black transition"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Yeni Şifre</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:border-black transition"
                      required
                      minLength={6}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Yeni Şifre (Tekrar)</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:border-black transition"
                      required
                      minLength={6}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={passwordSaving}
                    className="w-full bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition disabled:opacity-50"
                  >
                    {passwordSaving ? "Değiştiriliyor..." : "Şifreyi Değiştir"}
                  </button>
                </form>
              ) : (
                <p className="text-gray-500 text-sm">
                  Güvenliğiniz için şifrenizi düzenli olarak değiştirmenizi öneririz.
                </p>
              )}
            </div>

            <hr className="border-gray-100 my-6" />

            {/* Logout Button */}
            <button
              onClick={logout}
              className="w-full border border-red-200 text-red-600 py-3 rounded-lg font-medium hover:bg-red-50 transition"
            >
              Çıkış Yap
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}