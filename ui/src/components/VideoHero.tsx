import { Link } from 'react-router-dom';

const VideoHero = () => {
  // DEĞİŞEN KISIM: Artık kendi videomuzu kullanıyoruz
  // (public klasöründeki dosyalar "/" ile başlar)
  const videoUrl = "/hero-video.mp4";

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black">
      
      {/* Video Katmanı */}
      <video 
        className="absolute top-0 left-0 w-full h-full object-cover opacity-80"
        autoPlay 
        loop 
        muted 
        playsInline
      >
        <source src={videoUrl} type="video/mp4" />
        Tarayıcınız video etiketini desteklemiyor.
      </video>

      {/* ... Diğer kısımlar (Overlay, Yazılar) AYNI KALSIN ... */}
      
      <div className="absolute top-0 left-0 w-full h-full bg-black/40"></div>

      <div className="relative z-10 h-full flex flex-col justify-center items-center text-center text-white px-4">
        <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4 drop-shadow-lg">
          TARZINI <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">YANSIT</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl font-light tracking-wide drop-shadow">
          2025 Yeni Sezon Koleksiyonu ile sokak modasının ritmini yakala.
        </p>
        <a href="#products-section" className="group relative px-8 py-4 bg-white text-black font-bold text-sm uppercase tracking-wider overflow-hidden rounded-full transition-all hover:scale-105">
          <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-purple-500 to-pink-500 opacity-0 group-hover:opacity-20 transition-opacity"></span>
          Koleksiyonu Keşfet
        </a>
      </div>
    </div>
  );
};

export default VideoHero;