# 🛒 Discord Sipariş Yönetim Botu

Profesyonel, modern ve stabil bir Discord sipariş yönetim sistemi. Tamamen JSON tabanlı, çoklu sunucu (multi-guild) destekli, sıfır veri kaybı garantili.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Node](https://img.shields.io/badge/node-18+-green)
![Discord.js](https://img.shields.io/badge/discord.js-v14+-5865f2)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Özellikler

### 🔧 Core
- ✅ **Multi-Guild Destek** - Sınırsız sunucuda çalışır, veriler tamamen bağımsız
- ✅ **JSON Tabanlı Veri** - Veritabanı gerekmez, tüm veriler JSON dosyalarında saklanır
- ✅ **Otomatik Backup** - Bot kapatılsa bile hiçbir veri kaybolmaz
- ✅ **Modern Discord.js v14+** - En güncel API'ler kullanılır

### 🛒 Sipariş Sistemi
- ✅ **Kolay Sipariş Oluşturma** - Modal form ile profesyonel siparişler
- ✅ **Otomatik Onay Sistemi** - Onay/Reddetme butonu ile hızlı yönetim
- ✅ **Ticket Otomasyonu** - Sipariş onaylanınca otomatik ticket kanalı oluşturulur
- ✅ **Sipariş Takibi** - Tüm siparişler durumlarıyla kaydedilir

### 📦 Teslimat ve Geri Bildirim
- ✅ **Teslimat Onayı** - Müşteri projeyi teslim alır
- ✅ **Geri Bildirim Sistemi** - 1-5 yıldız puanlama + yorum
- ✅ **Geri Bildirim Analizi** - Tüm geri bildirimleri görüntüleme

### 📊 Loglama ve İzleme
- ✅ **Otomatik Logging** - Tüm işlemler kaydedilir
- ✅ **Yapılandırılabilir Log Kanalı** - İsteğe bağlı log gönderimi
- ✅ **Detaylı Raporlar** - Her işlem ile ayrıntılı bilgi

### 🎨 Kullanıcı Deneyimi
- ✅ **Modern Embed Tasarımları** - Professional ve okunması kolay arayüz
- ✅ **Interactive Butonları** - Tüm işlemler butonlarla yapılır
- ✅ **Modal Formları** - Güvenli ve düzenli veri girişi
- ✅ **Hata Yönetimi** - Kullanıcı dostça hata mesajları

## 🚀 Hızlı Başlangıç

**5 dakikada hazır!** [QUICKSTART.md](QUICKSTART.md) dosyasını okuyun.

```bash
# 1. Bağımlılıkları yükle
npm install

# 2. .env dosyası oluştur ve doldur
cp .env.example .env
# DISCORD_TOKEN ve CLIENT_ID'yi .env'ye yaz

# 3. Bot'u başlat
npm start

# 4. Discord'da sistem kur
/sipariş-sistemi-kur
```

## 📖 Dokümantasyon

- **[QUICKSTART.md](QUICKSTART.md)** - 5 dakikada başlangıç
- **[DEPLOY.md](DEPLOY.md)** - Detaylı kurulum rehberi
- **[CONFIG.md](CONFIG.md)** - Sistem konfigürasyonu
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Sistem mimarisi ve akışlar
- **[TEST.md](TEST.md)** - Test rehberi ve sorun giderme

## 📋 Komutlar

### Admin Komutları (Administrator yetkisi gereklidir)

```
/sipariş-sistemi-kur
  - sipariş-kanalı: Siparişlerin oluşturulacağı kanal
  - onay-kanalı: Siparişlerin onaylanacağı kanal
  - sipariş-sorumlusu: Yönetici rol veya kullanıcı
```

```
/sipariş-log-ayarla #kanal
  - Log kanalını belirler (opsiyonel)
```

```
/sipariş-yetki-rol @rol
  - Sipariş yöneticisi rolünü değiştirir
```

### Tüm Kullanıcılar

```
/sipariş-geribildirim
  - Tüm geri bildirimleri gösterir
```

```
/help
  - Yardım menüsü gösterir
```

## 🎯 İş Akışı

```
Müşteri "Sipariş Oluştur" butonuna basarsa
    ↓
Modal formunu doldurur
    ↓
Sipariş onay kanalına düşer
    ↓
Yönetici "Onayla" veya "Reddet" seçer
    ↓
Eğer REDDET seçerse:
    └─ Müşteriye DM ile red sebebi gönderilir
    
Eğer ONAYLA seçerse:
    ├─ Otomatik ticket kanalı açılır
    ├─ Müşteri ve yönetici kanala eklenir
    ├─ "Teslim Aldım" butonu gösterilir
    │
    └─ Müşteri "Teslim Aldım" basarsa
        ├─ Geri bildirim formu açılır
        ├─ Müşteri puanlama ve yorum yapar
        └─ Geri bildirim kaydedilir
```

## 📁 Proje Yapısı

```
├── index.js                    # Bot ana dosyası
├── commands/                   # Slash komutları
│   ├── siparis-sistemi-kur.js
│   ├── siparis-log-ayarla.js
│   ├── siparis-yetki-rol.js
│   ├── siparis-geribildirim.js
│   └── help.js
├── handlers/                   # Event handler'ları
│   ├── buttonHandlers.js       # Button tıklamalarını işler
│   ├── approvalHandlers.js     # Onay/reddetme işlemleri
│   └── modalHandlers.js        # Modal formu gönderimi
├── utils/                      # Utility fonksiyonlar
│   ├── DataManager.js          # JSON veri yönetimi
│   ├── EmbedManager.js         # Embed oluşturma
│   ├── ModalManager.js         # Modal oluşturma
│   ├── ValidationManager.js    # Veri validasyonu
│   └── CommandManager.js       # Komut yönetimi
├── data/                       # JSON veri dosyaları (otomatik oluşturulur)
│   ├── config-*.json           # Guild yapılandırması
│   ├── orders-*.json           # Siparişler
│   ├── feedback-*.json         # Geri bildirimleri
│   └── logs-*.json             # Sistem logları
├── package.json                # Bağımlılıklar
├── .env.example                # Environment örneği
├── README.md                   # Bu dosya
├── QUICKSTART.md               # Hızlı başlangıç
├── DEPLOY.md                   # Kurulum rehberi
├── CONFIG.md                   # Konfigürasyon
├── ARCHITECTURE.md             # Sistem mimarisi
└── TEST.md                     # Test rehberi
```

## 💾 Veri Yapısı

### config-{guildId}.json
```json
{
  "guildId": "123456789",
  "orderChannelId": "234567890",
  "approvalChannelId": "345678901",
  "orderResponsibleId": "456789012",
  "orderResponsibleType": "role",
  "logChannelId": "567890123",
  "setupDate": "2024-01-22T10:30:00.000Z",
  "statusUpdates": true
}
```

### orders-{guildId}.json
Her sipariş: ID, kullanıcı, detay, durum (pending/approved/rejected/delivered/completed)

### feedback-{guildId}.json
Her geri bildirim: rating (1-5), yorum, tarih

### logs-{guildId}.json
Her işlem: action, detay, timestamp

**➡️ Tüm veriler guild bazlı tutulur - sunucular arası sıfır karışma!**

## 🔒 Güvenlik

- ✅ **Token Koruması** - `.env` dosyasında gizli kalır
- ✅ **İzin Kontrolü** - Admin komutları kontrol edilir
- ✅ **Veri Validasyonu** - Tüm girdiler kontrol edilir
- ✅ **Error Handling** - Hata durumlarında güvenli

## 📈 Genişletilebilirlik

Bot kolayca genişletilebilir:
- **Yeni komut eklemek** - `commands/` klasöründe yeni dosya oluştur
- **Yeni handler** - `handlers/` klasöründe yeni dosya oluştur
- **Embed tasarımları** - `utils/EmbedManager.js` düzenle
- **Veri yönetimi** - `utils/DataManager.js` genişlet

## 🐛 Sorun Mu?

Sorunlar için [TEST.md](TEST.md) dosyasındaki sorun giderme bölümünü kontrol edin.

Sık sorulan sorular:
1. **Bot çalışmıyor** → `.env` dosyasını kontrol et
2. **Komutlar görülmüyor** → Bot'u yeniden başlat
3. **Butonlar çalışmıyor** → Önce `/sipariş-sistemi-kur` kur

## 📝 Lisans

MIT License - İsterseniz kullanabilir, değiştirebilir, dağıtabilirsiniz.

## 👤 Katkıda Bulun

Geliştirme önerileri ve bug raporları için pull request açın.

---

**Başlamaya hazır mısınız?** [QUICKSTART.md](QUICKSTART.md) dosyasını açın! 🚀
