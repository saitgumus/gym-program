# CrossFit Yağ Yakma Programı - Web Sayfası

Bu proje, kişiye özel CrossFit yağ yakma programınızı modern ve responsive bir web sayfası olarak sunar.

## Özellikler

- ✅ Modern ve sade tasarım
- ✅ Tamamen responsive (mobil, tablet, desktop uyumlu)
- ✅ Her hareket için görseller
- ✅ Renk kodlu günlük program
- ✅ Kolay okunabilir ve takip edilebilir yapı
- ✅ Print-friendly (yazdırma için optimize edilmiş)

## 🌐 GitHub Pages ile Yayınlama

Proje GitHub Pages için hazırlanmıştır. Yayınlamak için:

### Adımlar:

1. **GitHub Repository'sine Push Edin**
   ```bash
   git add .
   git commit -m "GitHub Pages için hazırlandı"
   git push origin main
   ```

2. **GitHub Pages'i Aktifleştirin**
   - GitHub repository'nize gidin
   - **Settings** > **Pages** bölümüne gidin
   - **Source** altında **GitHub Actions** seçeneğini seçin
   - Veya **Deploy from a branch** seçip **main** branch'ini seçin

3. **Otomatik Deploy**
   - `.github/workflows/deploy.yml` dosyası sayesinde her `main` branch'ine push yaptığınızda otomatik olarak deploy edilecektir
   - İlk deploy 1-2 dakika sürebilir
   - Deploy tamamlandıktan sonra siteniz `https://[kullanıcı-adınız].github.io/gym-program` adresinde yayında olacaktır

### Not:
- Repository adınız `gym-program` ise URL: `https://[kullanıcı-adınız].github.io/gym-program`
- Repository adınız kullanıcı adınızla aynıysa (örn: `saitgumus.github.io`), URL: `https://[kullanıcı-adınız].github.io`

## Nasıl Görüntülenir?

### Yöntem 1: Doğrudan Tarayıcıda Açma
1. `index.html` dosyasına çift tıklayın
2. Dosya varsayılan tarayıcınızda açılacaktır

### Yöntem 2: Terminal'den Açma (macOS)
```bash
open index.html
```

### Yöntem 3: Yerel Sunucu ile (Önerilen)
```bash
# Python 3 ile
python3 -m http.server 8000

# Ardından tarayıcınızda açın: http://localhost:8000
```

## Dosya Yapısı

```
gym-program/
├── index.html                    # Ana HTML dosyası
├── styles.css                    # Stil dosyası (CSS)
├── gym-program.md                # Orijinal program (Markdown)
├── README.md                     # Bu dosya
├── .nojekyll                     # Jekyll'i devre dışı bırakır
└── .github/
    └── workflows/
        └── deploy.yml            # GitHub Pages deploy workflow'u
```

## Responsive Tasarım

- **Desktop (1200px+)**: 3 sütunlu kart düzeni
- **Tablet (768px-1199px)**: 2 sütunlu kart düzeni
- **Mobil (< 768px)**: Tek sütun, tam genişlik

## Görseller

Görseller Unsplash'tan otomatik olarak yüklenmektedir. Internet bağlantısı gereklidir.

## Özelleştirme

### Renkleri Değiştirme
`styles.css` dosyasındaki `:root` bölümünden renkleri özelleştirebilirsiniz:

```css
:root {
    --primary-color: #2563eb;  /* Ana renk */
    --accent-color: #f59e0b;   /* Vurgu rengi */
    --success-color: #10b981;  /* Başarı rengi */
    /* ... */
}
```

### Görselleri Değiştirme
`index.html` dosyasındaki `<img src="...">` etiketlerinden görselleri değiştirebilirsiniz.

## Yazdırma

Sayfa yazdırma için optimize edilmiştir. Tarayıcınızdan `Dosya > Yazdır` veya `Ctrl/Cmd + P` ile yazdırabilirsiniz.

## Tarayıcı Desteği

- ✅ Chrome/Edge (önerilen)
- ✅ Safari
- ✅ Firefox
- ✅ Opera

## Lisans

Bu program kişiye özeldir ve profesyonel bir antrenör tarafından hazırlanmıştır.

---

💪 **Başarılar dileriz!**

