namespace Styleista.Application.Wrappers
{
    // <T> demek: İçine ister Ürün koy, ister Liste koy, ister Sipariş koy demek.
    public class ServiceResponse<T>
    {
        public T Data { get; set; }            // Taşıdığımız asıl veri
        public bool Success { get; set; }      // Başarılı mı?
        public string Message { get; set; }    // Mesaj (Opsiyonel)
        public List<string> Errors { get; set; } // Hatalar listesi

        // 1. Başarılı Senaryo (Veri var)
        public ServiceResponse(T data)
        {
            Data = data;
            Success = true;
            Errors = null;
        }

        // 2. Başarılı Senaryo (Sadece mesaj var, veri yok - Örn: Silme işlemi)
        public ServiceResponse(string message)
        {
            Success = true;
            Message = message;
            Data = default; // null
        }

        // 3. Hatalı Senaryo (Tek hata)
        public ServiceResponse(string errorMessage, bool success = false) // success parametresi overload karışmasın diye
        {
            Success = false;
            Message = errorMessage;
            Errors = new List<string> { errorMessage };
        }

        // 4. Hatalı Senaryo (Çoklu hata - Validasyon gibi)
        public ServiceResponse(List<string> errorMessages)
        {
            Success = false;
            Errors = errorMessages;
        }
    }
}
