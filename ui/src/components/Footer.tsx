export default function Footer() {
  return (
    <footer className="bg-black text-white pt-16 pb-8 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          
          {/* 1. Kolon: Marka */}
          <div className="space-y-4">
            <h3 className="text-2xl font-serif font-bold tracking-wider">STYLEISTA</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Modern, sürdürülebilir ve zamansız parçalarla tarzınızı yeniden tanımlayın.
            </p>
          </div>

          {/* 2. Kolon: Linkler */}
          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-widest text-gray-500">Alışveriş</h4>
            <ul className="space-y-3 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white transition">Yeni Gelenler</a></li>
              <li><a href="#" className="hover:text-white transition">Koleksiyonlar</a></li>
              <li><a href="#" className="hover:text-white transition">İndirim</a></li>
            </ul>
          </div>

          {/* 3. Kolon: Kurumsal */}
          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-widest text-gray-500">Kurumsal</h4>
            <ul className="space-y-3 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white transition">Hakkımızda</a></li>
              <li><a href="#" className="hover:text-white transition">Kariyer</a></li>
              <li><a href="#" className="hover:text-white transition">Gizlilik Politikası</a></li>
            </ul>
          </div>

          {/* 4. Kolon: Bülten */}
          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-widest text-gray-500">Bülten</h4>
            <p className="text-gray-400 text-sm mb-4">En yeni trendlerden haberdar olun.</p>
            <div className="flex">
              <input 
                type="email" 
                placeholder="E-Posta Adresiniz" 
                className="bg-gray-900 border border-gray-700 text-white px-4 py-2 w-full text-sm focus:outline-none focus:border-white transition"
              />
              <button className="bg-white text-black px-4 py-2 text-sm font-bold hover:bg-gray-200 transition">
                →
              </button>
            </div>
          </div>

        </div>

        {/* Alt Çizgi */}
        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
          <p>&copy; 2025 Styleista Inc. Tüm hakları saklıdır.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <span>Instagram</span>
            <span>Twitter</span>
            <span>LinkedIn</span>
          </div>
        </div>

      </div>
    </footer>
  );
}