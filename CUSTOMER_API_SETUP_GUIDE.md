# 🚀 RegAutoAI HVAC Systems - Müşteri API Kurulum Kılavuzu

## 📋 Gerekli API Anahtarları ve Servisler

RegAutoAI HVAC Systems platformunuzun tam işlevselliğinden fararlanmak için aşağıdaki API anahtarlarına ihtiyacınız olacak. Bu kılavuz, her bir servisi nasıl alacağınızı ve yapılandıracağınızı adım adım açıklamaktadır.

---

## ⚡ HANGİ API'LARA İHTİYACINIZ VAR?

### ✅ **Zorunlu (Mutlaka Gerekli)**

#### 1. 📱 **Twilio SMS API**
**Ne İçin**: Otomatik SMS bildirimleri (müşteri doğrulama, kayıt onayı, yönetici bildirimleri)
- **Maliyet**: $15/ay base + $0.0079/SMS (yaklaşık $30-50/ay)
- **Zorunluluk**: ⭐⭐⭐⭐⭐ Kritik (SMS olmadan lead yönetimi çalışmaz)

---

### 🔶 **Opsiyonel (İsteğe Bağlı - Ama Önerilen)**

#### 2. 🤖 **Google Gemini AI API**
**Ne İçin**: AI-powered müşteri yanıtları, chatbot, akıllı tavsiyeler
- **Maliyet**: Free tier (60 request/dakika) veya Paid ($0.00025/1K karakter)
- **Zorunluluk**: ⭐⭐⭐ Orta (AI chatbot özelliği için gerekli)

#### 3. 🔥 **Firebase** (Google Cloud)
**Ne İçin**: Veritabanı, kullanıcı yönetimi, hosting (optional backend)
- **Maliyet**: Spark Plan (FREE) - 1GB storage, 10GB bandwidth
- **Zorunluluk**: ⭐⭐ Düşük (CRM database için alternatif olarak kullanılabilir)

---

## 📱 1. TWILIO SMS API KURULUMU

### Adım 1: Twilio Hesabı Oluşturma

#### 1.1. Twilio'ya Kayıt Olun
- **URL**: https://www.twilio.com/try-twilio
- **Gerekli Bilgiler**:
  - Email adresiniz
  - Telefon numaranız (doğrulama için)
  - Şirket bilgileri (işletme adı, ülke)

#### 1.2. Hesap Doğrulama
```
Adımlar:
1. Email adresinize gelen doğrulama linkine tıklayın
2. Telefon numaranıza gelen 6 haneli kodu girin
3. İlk projenize isim verin (örn: "RegAutoAI HVAC Production")
```

### Adım 2: Twilio Phone Number Alma

#### 2.1. Phone Number Satın Alın
```
Console → Phone Numbers → Buy a Number
```

**Seçenekler**:
- **Toll-Free Number** (önerilen): $2/ay - Profesyonel görünüm (örn: +1-800-XXX-XXXX)
- **Local Number**: $1/ay - Yerel numara (örn: +1-214-XXX-XXXX - Dallas)

**Hangi Özellikleri Seçin**:
✅ SMS Enabled
✅ MMS Enabled (opsiyonel - resim gönderimi için)
❌ Voice (ihtiyacınız yok, SMS yeterli)

#### 2.2. Satın Alma Süreci
```
1. "Search" bölümünden istediğiniz bölge kodunu seçin
   Örnek: Texas için 214, 469, 972
2. Uygun numarayı seçin
3. "Buy" butonuna tıklayın
4. Ödeme yöntemini ekleyin (Kredi kartı veya PayPal)
```

### Adım 3: API Credentials Alma

#### 3.1. Account SID ve Auth Token
```
Twilio Console → Account → Settings → API Credentials
```

Göreceğiniz bilgiler:
```
Account SID: ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx (34 karakter)
Auth Token: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx (32 karakter)
```

#### 3.2. API Key Oluşturma (Önerilen - Daha Güvenli)
```
Twilio Console → API Keys & Tokens → Create API Key
```

Adımlar:
```
1. "Create new API key" butonuna tıklayın
2. Friendly name: "RegAutoAI HVAC Production"
3. Key Type: "Standard" seçin
4. "Create" butonuna tıklayın
```

Kaydedilecek bilgiler:
```
API Key SID: SKxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
API Key Secret: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
(⚠️ DİKKAT: Secret sadece BİR KEZ gösterilir! Hemen kopyalayın)
```

### Adım 4: Trial Account Sınırlamalarını Kaldırma

#### 4.1. Trial vs. Upgraded Account

**🆓 Trial Account (İlk 15 gün)**:
- Sadece doğrulanmış numaralara SMS gönderebilirsiniz
- Her SMS'te "Sent from a Twilio trial account" yazısı ekler
- $15.50 ücretsiz credit

**💳 Upgraded Account (Önerilen)**:
- Herkese SMS gönderebilirsiniz
- Profesyonel SMS'ler (trial mesajı yok)
- Minimum $20 ödeme yapın

#### 4.2. Upgrade İşlemi
```
Twilio Console → Billing → Upgrade Account
```

**Gerekli Bilgiler**:
- Kredi kartı bilgileri
- Billing adresi
- Tax ID (opsiyonel - US dışı için)

**İlk Yükleme Önerisi**: $50 (yaklaşık 6000 SMS)

### Adım 5: Messaging Service Kurulumu (Opsiyonel - Önerilen)

#### 5.1. Messaging Service Oluşturma
```
Twilio Console → Messaging → Services → Create new Messaging Service
```

Adımlar:
```
1. Friendly Name: "RegAutoAI HVAC Notifications"
2. Use Case: "Notifications, Alerts & Confirmations"
3. Sender Pool: Aldığınız phone number'ı ekleyin
4. "Create" butonuna tıklayın
```

**Avantajları**:
- Birden fazla numara kullanabilme (scalability)
- Gelişmiş raporlama
- A2P 10DLC registration (US carrier compliance)

### Adım 6: A2P 10DLC Registration (US Müşterileri İçin - Önerilen)

**A2P 10DLC Nedir?**: Application-to-Person messaging için US carrier gereksinimleri

#### 6.1. Brand Registration
```
Twilio Console → Messaging → Regulatory Compliance → Get Started
```

**Gerekli Bilgiler**:
- Legal business name
- Business registration number (EIN - Employer Identification Number)
- Business address
- Business phone
- Business website

**Maliyet**: $4 one-time registration fee

#### 6.2. Campaign Registration
```
Brand oluşturduktan sonra → Create New Campaign
```

**Campaign Use Case**: "Customer Care"
**Açıklama örneği**:
```
"HVAC service notifications including:
- Appointment confirmations
- Service completion updates
- Emergency repair alerts
- Customer verification codes"
```

**Maliyet**: $10/ay per campaign

**⏱️ Onay Süresi**: 1-7 gün (genelde 1-2 gün)

**Sonuç**: SMS delivery rate %99+'a çıkar (trial account'ta %60-70)

---

## 🤖 2. GOOGLE GEMINI AI API KURULUMU

### Adım 1: Google Cloud Projesi Oluşturma

#### 1.1. Google Cloud Console'a Giriş
- **URL**: https://console.cloud.google.com
- Google hesabınızla giriş yapın (Gmail)

#### 1.2. Yeni Proje Oluşturma
```
Console → Select a project → New Project
```

**Proje Bilgileri**:
- Project Name: "RegAutoAI HVAC AI"
- Project ID: `RegAutoAI-hvac-ai-XXXXX` (otomatik oluşur)
- Organization: (varsa seçin, yoksa boş bırakın)

### Adım 2: Gemini AI API'yi Aktifleştirme

#### 2.1. API Library'ye Gidin
```
Console → APIs & Services → Library
```

#### 2.2. Gemini API'yi Bulun ve Aktifleştirin
```
Arama: "Generative Language API"
→ "Generative Language API" seçin
→ "Enable" butonuna tıklayın
```

### Adım 3: API Key Oluşturma

#### 3.1. Credentials Sayfası
```
Console → APIs & Services → Credentials
```

#### 3.2. API Key Oluşturma
```
"+ Create Credentials" → "API Key"
```

**Oluşan Key**:
```
API Key: AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX (39 karakter)
```

#### 3.3. API Key'i Güvenli Hale Getirme (Önemli!)
```
API key oluştuktan sonra → Edit API key (kalem ikonu)
```

**Güvenlik Ayarları**:
1. **Application restrictions**:
   - "HTTP referrers (web sites)" seçin
   - Allowed referrers:
     ```
     https://yourdomain.com/*
     https://www.yourdomain.com/*
     https://vercel.app/*
     ```

2. **API restrictions**:
   - "Restrict key" seçin
   - Sadece "Generative Language API" seçin

3. "Save" butonuna tıklayın

### Adım 4: Faturalama Kurulumu (Free Tier)

#### 4.1. Billing Account Oluşturma
```
Console → Billing → Create account
```

**Free Tier Limitleri** (Gemini 1.5 Flash):
```
✅ 15 requests/dakika (FREE)
✅ 1 milyon tokens/gün (FREE)
✅ 1500 requests/gün (FREE)
```

**Not**: Kredi kartı bilgisi istenebilir ama **otomatik ücretlendirme OLMAZ** (Free tier aşılırsa API durur, charge olmaz).

### Adım 5: Test Etme

#### 5.1. API Explorer ile Test
```
Console → APIs & Services → Enabled APIs → Generative Language API → "Try this API"
```

**Test Request**:
```json
POST https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=YOUR_API_KEY

Body:
{
  "contents": [{
    "parts": [{
      "text": "Explain HVAC systems in simple terms"
    }]
  }]
}
```

**Başarılı Response**: 200 OK + AI-generated text

---

## 🔥 3. FIREBASE KURULUMU (Opsiyonel)

### Adım 1: Firebase Projesi Oluşturma

#### 1.1. Firebase Console
- **URL**: https://console.firebase.google.com
- "Add project" veya mevcut Google Cloud projenizi bağlayın

#### 1.2. Proje Yapılandırması
```
1. Project name: "RegAutoAI HVAC AI" (Google Cloud projeniz)
2. Google Analytics: Enable (önerilen)
3. Analytics account: Default Account for Firebase
4. "Create project" → 30-60 saniye bekleyin
```

### Adım 2: Web App Ekleme

#### 2.1. Web App Register
```
Firebase Console → Project Overview → + Add app → Web (</> icon)
```

#### 2.2. App Registration
```
1. App nickname: "RegAutoAI HVAC Web"
2. ✅ "Also set up Firebase Hosting" (seçin)
3. "Register app"
```

#### 2.3. Firebase Config Alma
```javascript
// Göreceğiniz Firebase configuration:
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "RegAutoAI-hvac-ai.firebaseapp.com",
  projectId: "RegAutoAI-hvac-ai",
  storageBucket: "RegAutoAI-hvac-ai.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:xxxxxxxxxxxxx",
  measurementId: "G-XXXXXXXXXX"
};
```

**⚠️ DİKKAT**: Bu config'i kopyalayın ve güvenli bir yere kaydedin!

### Adım 3: Firebase Services'i Aktifleştirme

#### 3.1. Firestore Database (Önerilen)
```
Firebase Console → Build → Firestore Database → "Create database"
```

**Ayarlar**:
- Start in: **Production mode** (seçin)
- Location: **us-central1** (veya size yakın region)

#### 3.2. Authentication (Kullanıcı girişi için)
```
Firebase Console → Build → Authentication → "Get started"
```

**Sign-in methods** (aktifleştirin):
- ✅ Email/Password
- ✅ Google (opsiyonel)

#### 3.3. Storage (Dosya yükleme için)
```
Firebase Console → Build → Storage → "Get started"
```

**Rules** (başlangıç için):
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## 🔐 4. API ANAHTARLARINI PLATFORMDA AYARLAMA

### Adım 1: RegAutoAI HVAC Admin Dashboard'a Giriş

```
1. https://yourdomain.com/admin adresine gidin
2. Admin hesabınızla giriş yapın
```

### Adım 2: Settings / Configuration Sayfası

```
Admin Dashboard → Settings → API Configuration
```

### Adım 3: API Anahtarlarını Girin

#### 🔵 Twilio SMS Configuration
```
┌─────────────────────────────────────────────────────┐
│  📱 Twilio SMS Settings                             │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Account SID (veya API Key SID):                   │
│  ┌───────────────────────────────────────────────┐ │
│  │ ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx            │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  Auth Token (veya API Key Secret):                 │
│  ┌───────────────────────────────────────────────┐ │
│  │ ••••••••••••••••••••••••••••••••              │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  Twilio Phone Number:                              │
│  ┌───────────────────────────────────────────────┐ │
│  │ +1-800-555-1234                               │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  [Test SMS]  [Save Configuration]                  │
└─────────────────────────────────────────────────────┘
```

#### 🔵 Google Gemini AI Configuration
```
┌─────────────────────────────────────────────────────┐
│  🤖 Google Gemini AI Settings                       │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Gemini API Key:                                    │
│  ┌───────────────────────────────────────────────┐ │
│  │ AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX        │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  Model Selection:                                   │
│  ┌───────────────────────────────────────────────┐ │
│  │ gemini-1.5-flash  ▼                           │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  [Test AI]  [Save Configuration]                    │
└─────────────────────────────────────────────────────┘
```

#### 🔵 Firebase Configuration
```
┌─────────────────────────────────────────────────────┐
│  🔥 Firebase Settings                               │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Firebase Config (JSON):                            │
│  ┌───────────────────────────────────────────────┐ │
│  │ {                                             │ │
│  │   "apiKey": "AIza...",                        │ │
│  │   "authDomain": "RegAutoAI-hvac.firebaseapp.com",  │ │
│  │   "projectId": "RegAutoAI-hvac",                   │ │
│  │   ...                                         │ │
│  │ }                                             │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  [Test Connection]  [Save Configuration]            │
└─────────────────────────────────────────────────────┘
```

### Adım 4: Test & Verify

#### Test Checklist:
```
✅ Twilio SMS Test:
   → "Test SMS" butonuna tıklayın
   → Kendi telefonunuza test SMS gönderin
   → SMS 1-5 saniye içinde gelmeli

✅ Gemini AI Test:
   → "Test AI" butonuna tıklayın
   → Sample query: "What's HVAC?"
   → AI response görünmeli

✅ Firebase Test:
   → "Test Connection" butonuna tıklayın
   → "Connection successful" mesajı almalısınız
```

---

## 💰 5. MALİYET ANALİZİ & BÜTÇE PLANLAMA

### Twilio SMS Maliyetleri

#### Aylık Sabit Maliyetler:
```
Phone Number (Toll-Free):         $2.00/ay
A2P 10DLC Campaign:               $10.00/ay
Messaging Service (opsiyonel):     $0.00 (free)
─────────────────────────────────────────
TOPLAM SABİT:                     $12.00/ay
```

#### Değişken Maliyetler (SMS başına):
```
US SMS (Giden):                   $0.0079/SMS
US SMS (Gelen):                   $0.0079/SMS

Örnek Senaryo (100 lead/ay):
─────────────────────────────────────────
100 lead × 3 SMS/lead = 300 SMS
300 SMS × $0.0079 = $2.37

TOPLAM (100 lead/ay):             ~$15/ay
TOPLAM (500 lead/ay):             ~$50/ay
TOPLAM (1000 lead/ay):            ~$95/ay
```

### Google Gemini AI Maliyetleri

#### Free Tier (Yeterli Çoğu HVAC İşletme İçin):
```
✅ 15 requests/dakika
✅ 1 milyon tokens/gün
✅ 1500 requests/gün

Karşıladığı Kullanım:
- Günde 200 müşteri sorgusu (AI chatbot)
- Ortalama 5 mesaj/müşteri
= Günde 1000 request → FREE ✅
```

#### Paid Tier (Çok Yüksek Trafik İçin):
```
Gemini 1.5 Flash:
- Input: $0.000125 / 1K karakter
- Output: $0.000375 / 1K karakter

Örnek (1000 chat/gün):
1000 query × 500 karakter avg = 500K karakter/gün
500K karakter/gün × $0.000125 = $0.0625/gün
Aylık: ~$2/ay → İHMAL EDİLEBİLİR
```

### Firebase Maliyetleri

#### Spark Plan (FREE - Küçük İşletmeler İçin Yeterli):
```
✅ Firestore: 50K reads/day, 20K writes/day
✅ Storage: 5GB
✅ Hosting: 10GB/ay bandwidth
✅ Authentication: Unlimited users

Karşıladığı Kullanım:
- 500 aktif müşteri
- 100 yeni lead/gün
- 10GB web traffic
→ Çoğu HVAC business için YETER
```

#### Blaze Plan (Pay-as-you-go):
```
Firestore (aşan kullanım için):
- Read: $0.06 / 100K operations
- Write: $0.18 / 100K operations
- Storage: $0.18/GB/ay

Örnek (200K operations/ay aşım):
200K ops × $0.06 = $12/ay

Tahmini Aylık (500 customer, 200 lead/ay):
$5-15/ay
```

---

## 📊 6. TOPLAM MALİYET ÖZETİ

### Startup Phase (İlk 3 Ay - 50 customer/ay)

| Servis | Aylık Maliyet | Açıklama |
|--------|---------------|----------|
| **Twilio SMS** | $15 | Sabit $12 + ~150 SMS |
| **Gemini AI** | $0 | Free tier yeterli |
| **Firebase** | $0 | Spark plan yeterli |
| **TOPLAM** | **$15/ay** | Çok düşük! |

### Growth Phase (Ay 6-12 - 200 customer/ay)

| Servis | Aylık Maliyet | Açıklama |
|--------|---------------|----------|
| **Twilio SMS** | $50 | Sabit $12 + ~600 SMS |
| **Gemini AI** | $0 | Free tier hala yeterli |
| **Firebase** | $0-5 | Spark plan (veya minimal Blaze) |
| **TOPLAM** | **$50-55/ay** | Hala çok uygun! |

### Scale Phase (Ay 12+ - 500+ customer/ay)

| Servis | Aylık Maliyet | Açıklama |
|--------|---------------|----------|
| **Twilio SMS** | $120 | Sabit $12 + ~1500 SMS |
| **Gemini AI** | $5-10 | Yüksek chatbot kullanımı |
| **Firebase** | $10-20 | Blaze plan (medium usage) |
| **TOPLAM** | **$135-150/ay** | Ölçeklenebilir |

**💡 İyi Haber**: Müşteri başına maliyet $0.25-0.50 (çok düşük!) ve scale ettikçe azalır!

---

## ⚠️ 7. GÜVENLİK EN İYİ PRATİKLERİ

### API Anahtarları Güvenliği

#### ❌ YAPMAYIN:
```javascript
// KESİNLİKLE YAPMAYIN - Kodda hardcode
const TWILIO_AUTH_TOKEN = "abc123...";
```

#### ✅ YAPIN:
```javascript
// Environment variables kullanın
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
```

### Environment Variables (.env dosyası)

#### Local Development (.env):
```bash
# Twilio
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_PHONE_NUMBER=+18005551234

# Google Gemini
GOOGLE_GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# Firebase
FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
FIREBASE_AUTH_DOMAIN=RegAutoAI-hvac.firebaseapp.com
FIREBASE_PROJECT_ID=RegAutoAI-hvac
FIREBASE_STORAGE_BUCKET=RegAutoAI-hvac.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789012
FIREBASE_APP_ID=1:123456789012:web:xxxxxxxxxxxxx
```

#### Production (Vercel Environment Variables):
```
Vercel Dashboard → Project → Settings → Environment Variables

Eklenecek tüm değişkenler:
- TWILIO_ACCOUNT_SID
- TWILIO_AUTH_TOKEN
- TWILIO_PHONE_NUMBER
- GOOGLE_GEMINI_API_KEY
- FIREBASE_API_KEY
- ... (tüm Firebase config)
```

### .gitignore (Önemli!)
```
# Environment variables
.env
.env.local
.env.production

# API keys
**/config/secrets.js
apikeys.txt
```

---

## 🆘 8. TROUBLESHOOTING & YARDIM

### Sık Karşılaşılan Sorunlar

#### Twilio SMS Gönderilmiyor

**Sorun**: "SMS sent but not received"
**Çözüm**:
```
1. Twilio Console → Phone Numbers → Your number
2. Messaging Configuration kontrol edin:
   ✅ "Accept Incoming" seçili mi?
   ✅ Webhook URL doğru mu?

3. Twilio Logs'u kontrol edin:
   Console → Monitor → Logs → Errors
```

**Sorun**: "Unverified number" hatası
**Çözüm**:
```
Trial account kullanıyorsunuz.
→ Upgrade yapın ($20 minimum yükleme)
→ VEYA hedef numarayı Verified Caller IDs'e ekleyin
```

#### Gemini AI Response Yok

**Sorun**: "API key invalid"
**Çözüm**:
```
1. API key doğru kopyalandı mı? (39 karakter)
2. Google Cloud Console → Enabled APIs kontrol:
   "Generative Language API" enabled mi?
3. Billing account bağlı mı? (Free tier için bile gerekli)
```

**Sorun**: "Quota exceeded"
**Çözüm**:
```
Free tier limitine ulaştınız (15 req/dakika)
→ 1 dakika bekleyin
→ VEYA Paid tier'a geçin (rarely needed)
```

#### Firebase Connection Failed

**Sorun**: "Firebase config invalid"
**Çözüm**:
```
1. Firebase config JSON formatında mı?
2. Tüm required fields var mı? (apiKey, authDomain, projectId...)
3. Firebase Console → Project Settings → Firebase SDK snippet
   → Web → Config'i yeniden kopyalayın
```

---

## 📞 9. DESTEK & İLETİŞİM

### RegAutoAI HVAC Support

**Email**: support@RegAutoAIhvacsystems.com
**Live Chat**: https://RegAutoAIhvacsystems.com/support
**Phone**: +1-800-RegAutoAI-HVAC (Enterprise customers only)

**Response Time**:
- Email: <4 hours (business hours)
- Chat: Instant (9am-6pm ET)

### Vendor Support Linkleri

**Twilio Support**:
- Help Center: https://support.twilio.com
- Console Logs: https://console.twilio.com/monitor/logs
- Community Forum: https://support.twilio.com/community

**Google Cloud / Gemini Support**:
- Documentation: https://ai.google.dev/docs
- Stack Overflow: Tag [google-generative-ai]
- Issue Tracker: https://issuetracker.google.com

**Firebase Support**:
- Documentation: https://firebase.google.com/docs
- StackOverflow: Tag [firebase]
- Community: https://firebase.google.com/community

---

## ✅ 10. KURULUM CHECKLIST

### Pre-Launch Checklist

```
API Setup:
[ ] Twilio hesabı oluşturuldu
[ ] Twilio phone number alındı
[ ] Twilio API keys alındı
[ ] A2P 10DLC registration tamamlandı (US için)
[ ] Test SMS başarılı

[ ] Google Cloud projesi oluşturuldu
[ ] Gemini API enabled
[ ] Gemini API key alındı
[ ] Test request başarılı

[ ] Firebase projesi oluşturuldu (opsiyonel)
[ ] Firestore enabled (opsiyonel)
[ ] Firebase config alındı (opsiyonel)

Environment Variables:
[ ] .env dosyası oluşturuldu
[ ] Tüm API keys eklendi
[ ] .env dosyası .gitignore'a eklendi

Vercel Deployment:
[ ] Environment variables Vercel'e eklendi
[ ] Test deployment başarılı
[ ] Production deployment başarılı

Testing:
[ ] Admin dashboard'da API test başarılı
[ ] Gerçek müşteriye test SMS gönderildi
[ ] AI chatbot test edildi
[ ] End-to-end flow test edildi

Documentation:
[ ] API keys güvenli yere kaydedildi (LastPass, 1Password vb.)
[ ] Backup alındı
[ ] Takıma paylaşıldı (if applicable)
```

---

## 📄 11. EK KAYNAKLAR

### Video Tutorials (Hazırlanacak)

1. **"Twilio SMS Setup - Complete Guide"** (8 min)
   - Hesap oluşturma
   - Phone number alma
   - API keys
   - Test SMS

2. **"Google Gemini AI Integration"** (6 min)
   - Google Cloud setup
   - API enable
   - Test request

3. **"RegAutoAI HVAC Admin Configuration"** (5 min)
   - API keys girişi
   - Test & verify
   - Troubleshooting

### Downloadable Templates

- **API Keys Spreadsheet** (Excel template):
  ```
  | Service | Key Type | Value | Created Date | Expires |
  |---------|----------|-------|--------------|---------|
  | Twilio  | Account SID | AC... | 2024-12-08 | Never |
  ...
  ```

- **.env Template** (kopyala-yapıştır hazır):
  ```bash
  # Twilio
  TWILIO_ACCOUNT_SID=YOUR_ACCOUNT_SID_HERE
  TWILIO_AUTH_TOKEN=YOUR_AUTH_TOKEN_HERE
  ...
  ```

---

## 🎯 SONRAKI ADIMLAR

### Kurulum Tamamlandıktan Sonra:

1. **İlk Lead Test Edin**
   - Website'den test lead gönderin
   - SMS notification geldiğini doğrulayın
   - Admin dashboard'da görünüyor mu kontrol edin

2. **Team'i Eğitin**
   - Admin dashboard kullanımı
   - Lead management
   - Customer follow-up

3. **Analytics Setup**
   - Google Analytics entegrasyonu
   - Conversion tracking
   - Monthly reports

4. **Go Live!**
   - Website'i yayınlayın
   - Marketing kampanyalarını başlatın
   - Müşteri kazanmaya başlayın! 🚀

---

**Son Güncelleme**: 8 Aralık 2024
**Versiyon**: 1.0
**Hazırlayan**: RegAutoAI HVAC Systems Technical Team
