# 📦 Barkodlu Stok Takip Uygulaması (Mobile Barcode Inventory Manager)

Bu uygulama; depo, market veya kişisel envanter yönetimini kolaylaştırmak amacıyla geliştirilmiş, çevrimdışı (offline) çalışabilen, modern tasarımlı mobil stok takip uygulamasıdır. Kullanıcıların cihaz kamerasıyla ürün barkodlarını tarayarak hızlıca stok girişi yapmalarını, fiyat takibi (₺) yapmalarını, konum/depo belirtmelerini ve tek tuşla hızlı satış (stok düşürme) yapmalarını sağlar.

---

## ✨ Özellikler

- **📷 Canlı Barkod Tarama**: `expo-camera` kullanarak çoğu ticari barkod formatını (EAN-13, EAN-8, UPC, Code-128, QR vb.) cihaz kamerasıyla anında okur.
- **💾 Yerel Çevrimdışı SQLite Veritabanı**: Verilerinizi internet bağlantısı gerekmeden cihazda güvenle saklar (`expo-sqlite` asenkron API'si).
- **🛒 Tek Tuşla Hızlı Satış**: Tarama esnasında veya ürün listesinde tek tıkla ürünün stok adedini 1 adet düşürebilme.
- **✏️ Envanter Güncelleme & Düzenleme**: Ürün adı, geliş fiyatı (₺), güncel stok miktarı ve depo konumu bilgilerini istediğiniz zaman düzenleyebilme.
- **🔍 Arama ve Filtreleme**: Barkod, ürün adı veya depo adına göre hızlı anlık arama motoru.
- **🌓 Dinamik Arayüz / Tema**: Cihaz tercihine göre otomatik karanlık (Dark Mode) ve aydınlık (Light Mode) tema desteği (Indigo renk paletiyle premium estetik).
- **📶 Tünel (Tunnel) Desteği**: Güvenlik duvarı veya Wi-Fi kısıtlamalarına takılmadan `ngrok` üzerinden telefonda kolayca test edilebilir.

---

## 🛠️ Kullanılan Teknolojiler & Kütüphaneler

- **Çatı (Framework)**: Expo SDK 54 & React Native (TypeScript)
- **Navigasyon**: Expo Router (Dosya tabanlı sekme navigasyonu)
- **Veritabanı**: `expo-sqlite` (Yerel veritabanı motoru)
- **Kamera**: `expo-camera` (Gelişmiş barkod tarayıcı desteği)
- **Animasyonlar**: `react-native-reanimated` (Akıcı arayüz geçişleri)
- **Arayüz Tasarımı**: HSL renk sistemiyle özelleştirilmiş, gölge efektleri ve yuvarlatılmış köşelere sahip modern kart tasarımları.

---

## 🚀 Kurulum ve Çalıştırma

Projeyi yerel makinenizde çalıştırmak için aşağıdaki adımları takip edin:

### 1. Gereksinimler
- Bilgisayarınızda **Node.js** (LTS sürümü önerilir) kurulu olmalıdır.
- Mobil cihazınızda **Expo Go** (App Store veya Google Play Store'dan ücretsiz indirilebilir) uygulaması kurulu olmalıdır.

### 2. Bağımlılıkları Yükleyin
Proje klasörüne gidin ve gerekli kütüphaneleri yükleyin:
```bash
npm install --legacy-peer-deps
```

### 3. Geliştirme Sunucusunu Başlatın
Telefonunuzda test etmek için projeyi **Tünel (Tunnel) modunda** başlatmanız önerilir:
```bash
npx expo start --tunnel
```

### 4. Telefonunuzda Açın
- **Android**: Expo Go uygulamasını açın ve bilgisayar ekranındaki QR kodu taratın.
- **iOS**: Telefonunuzun varsayılan Kamera uygulamasını açın, QR kodu taratın ve sarı renkte beliren **"Expo Go ile Aç"** seçeneğine dokunun.

---

## 📂 Dosya Yapısı

```text
demoBarkod/
├── src/
│   ├── app/
│   │   ├── _layout.tsx      # Uygulama genel düzeni, DB başlatma ve Tab navigasyonu
│   │   ├── index.tsx         # Kamera ile barkod tarama ana ekranı
│   │   ├── add-product.tsx   # Yeni ürün ekleme formu
│   │   └── products.tsx      # Kayıtlı ürünler listesi ve arama motoru
│   ├── components/
│   │   ├── product-card.tsx         # Stok kartı bileşeni
│   │   ├── product-detail-modal.tsx # Ürün detayı ve hızlı satış arayüzü
│   │   ├── edit-product-modal.tsx   # Ürün düzenleme formu
│   │   ├── scan-result-overlay.tsx  # Canlı tarama sonucu alt kartı
│   │   └── scanner-overlay.tsx      # Kamera üstü hedef çerçeve animasyonu
│   ├── services/
│   │   └── database.ts      # SQLite CRUD (Insert, Select, Update, Delete) sorguları
│   └── constants/
│       └── theme.ts         # Renk paletleri ve global tema değişkenleri
├── app.json                 # Expo proje ayarları (kamera izinleri vb.)
└── package.json             # Proje bağımlılıkları ve scriptleri
```

---

## 📝 Veritabanı Tablo Şeması

```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  barcode TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  purchasePrice REAL NOT NULL DEFAULT 0,
  stockQuantity INTEGER NOT NULL DEFAULT 0,
  warehouse TEXT NOT NULL DEFAULT '',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
```

---

## 📄 Lisans
Bu proje eğitim ve demo amacıyla geliştirilmiş olup kişisel kullanım için tamamen ücretsizdir.
