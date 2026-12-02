
# Kampüs Etkinlikleri API

## Sprint 9 - Tam CRUD ve Sorgulama İşlemleri

Bu proje, Kampüs Etkinlikleri uygulaması için Node.js, Express, MongoDB ve Mongoose kullanılarak geliştirilmiş REST API uygulamasıdır.

Sprint 7'de Express backend altyapısı oluşturulmuştur. Sprint 8'de etkinlik verileri MongoDB Atlas veritabanına taşınmıştır. Sprint 9'da ise tam CRUD işlemleri, arama, filtreleme ve yaklaşan etkinlik sorgusu eklenmiştir.

## Kullanılan Teknolojiler

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- dotenv
- cors
- JavaScript ES Modules
- Postman
- Newman

## Proje Yapısı

```text
backend/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   └── event-controller.js
│   ├── data/
│   │   └── seed-events.js
│   ├── models/
│   │   └── event-model.js
│   ├── routes/
│   │   └── event-routes.js
│   ├── utils/
│   │   └── date.js
│   ├── app.js
│   ├── server.js
│   └── seed.js
├── requests/
│   ├── kampus-api.json
│   └── run-results.json
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Kurulum

Backend klasöründe paketleri yükleyin:

```bash
npm install
```

## Ortam Değişkenleri

Backend klasöründe `.env` dosyası oluşturun.

Örnek `.env.example` içeriği:

```env
PORT=3000
STUDENT_NUMBER=YOUR_STUDENT_NUMBER
MONGODB_URI=mongodb://127.0.0.1:27017/kampus
```

MongoDB Atlas kullanılıyorsa yerel `.env` dosyasına gerçek bağlantı adresi yazılmalıdır.

- `PORT`: Sunucunun çalışacağı port.
- `STUDENT_NUMBER`: Öğrenci numarası.
- `MONGODB_URI`: MongoDB bağlantı adresi.

Gerçek MongoDB Atlas bağlantı adresi ve şifresi GitHub'a gönderilmemelidir.

`.env` dosyası `.gitignore` içerisinde tutulur. `.env.example` yalnızca örnek değerler içerir.

## Sunucuyu Çalıştırma

Geliştirme modu:

```bash
npm run dev
```

Normal başlatma:

```bash
npm start
```

API adresi:

```text
http://localhost:3000
```

Sunucu başlatılmadan önce MongoDB bağlantısı kurulur. Veritabanı bağlantısı başarısız olursa sunucu başlatılmaz.

## MongoDB ve Mongoose

Veritabanı bağlantısı:

```text
src/config/database.js
```

dosyasında tanımlanmıştır.

Etkinlik modeli:

```text
src/models/event-model.js
```

dosyasında oluşturulmuştur.

### Etkinlik alanları

| Alan | Kural |
|---|---|
| title | Zorunlu, trim, 3-100 karakter |
| category | Zorunlu, enum |
| capacity | Number, minimum 0, varsayılan 0 |
| date | Zorunlu, Date |
| time | Varsayılan boş metin |
| location | Trim, varsayılan boş metin |
| description | Trim, en fazla 500 karakter |
| createdAt | Otomatik |
| updatedAt | Otomatik |

İzin verilen kategoriler:

- Seminer
- Atölye
- Söyleşi
- Yarışma

Mongoose `timestamps` özelliği sayesinde `createdAt` ve `updatedAt` alanları otomatik oluşturulur.

MongoDB her etkinlik için otomatik `_id` değeri oluşturur.

## Tarih İşlemleri

Tarih yardımcı fonksiyonları:

```text
src/utils/date.js
```

dosyasında bulunmaktadır.

Kullanılan fonksiyonlar:

- `parseDate(value)`: GG-AA-YYYY biçimindeki metni Date nesnesine dönüştürür.
- `formatDate(date)`: Date nesnesini GG-AA-YYYY biçiminde gösterir.
- `todayStart()`: Bugünün UTC başlangıç tarihini döndürür.

API tarih biçimi:

```text
GG-AA-YYYY
```

Örnek:

```text
15-10-2026
```

Tarih MongoDB'de gerçek Date türünde saklanır. API JSON yanıtında ise `GG-AA-YYYY` biçiminde gösterilir.

Geçersiz tarihler kabul edilmez.

## Seed İşlemi

Başlangıç etkinlikleri:

```text
src/data/seed-events.js
```

dosyasında tutulur.

Seed çalıştırıcısı:

```text
src/seed.js
```

dosyasıdır.

Başlangıç verilerini yüklemek için:

```bash
npm run seed
```

Seed işlemi mevcut etkinlik kayıtlarını siler ve altı başlangıç etkinliğini yeniden ekler.

Bu nedenle seed iki kez çalıştırıldığında kayıt sayısı 12'ye çıkmaz; koleksiyonda yeniden altı başlangıç kaydı bulunur.

**Önemli:** Seed çalıştırıldığında POST ile sonradan oluşturulan kayıtlar da silinir.

## REST API Sözleşmesi

| Method | Endpoint | Açıklama | Başarılı | Hata |
|---|---|---|---|---|
| GET | `/health` | Sunucu sağlık kontrolü | 200 | - |
| GET | `/events` | Etkinlik listesini getirir | 200 | 500 |
| GET | `/events?search=` | Başlığa göre arar | 200 | 500 |
| GET | `/events?category=` | Kategoriye göre filtreler | 200 | 500 |
| GET | `/events/upcoming` | Bugünkü ve gelecekteki etkinlikleri getirir | 200 | 500 |
| GET | `/events/:id` | ID ile etkinlik getirir | 200 | 404 |
| POST | `/events` | Yeni etkinlik oluşturur (JWT gerekir) | 201 | 400, 401 |
| PATCH | `/events/:id` | Yalnızca sahibi günceller (JWT gerekir) | 200 | 400, 401, 403, 404 |
| DELETE | `/events/:id` | Yalnızca sahibi siler (JWT gerekir) | 204 | 401, 403, 404 |

### 1. GET /health

Sunucunun çalıştığını kontrol eder.

```text
GET http://localhost:3000/health
```

Başarılı yanıt:

```json
{
  "status": "ok",
  "time": "2026-11-25T09:00:00.000Z",
  "student": "YOUR_STUDENT_NUMBER"
}
```

HTTP Status: `200 OK`

### 2. GET /events

MongoDB'deki etkinliklerin tamamını tarih ve saate göre artan sırada getirir.

```text
GET http://localhost:3000/events
```

HTTP Status: `200 OK`

### 3. GET /events?search=

Etkinlik başlığında metin araması yapar.

Arama büyük/küçük harf duyarsızdır.

Örnek:

```text
GET http://localhost:3000/events?search=robotik
```

HTTP Status: `200 OK`

Arama metnindeki özel regex karakterleri güvenli biçimde ele alınır.

### 4. GET /events?category=

Etkinlikleri kategoriye göre filtreler.

Örnek:

```text
GET http://localhost:3000/events?category=Atölye
```

HTTP Status: `200 OK`

### 5. Arama ve kategori filtresini birlikte kullanma

İki query parametresi aynı istekte kullanılabilir.

```text
GET http://localhost:3000/events?search=arduino&category=Atölye
```

Sonuç hem arama hem kategori koşulunu karşılayan etkinliklerden oluşur.

HTTP Status: `200 OK`

### 6. GET /events/upcoming

Bugünün tarihindeki ve gelecekteki etkinlikleri getirir.

```text
GET http://localhost:3000/events/upcoming
```

Geçmiş tarihli etkinlikler listeye dahil edilmez.

Etkinlikler tarih ve saate göre artan sırada döndürülür. En yakın etkinlik ilk sırada bulunur.

HTTP Status: `200 OK`

### 7. GET /events/:id

MongoDB ObjectId kullanılarak tek etkinliği getirir.

Örnek:

```text
GET http://localhost:3000/events/MONGODB_OBJECT_ID
```

Etkinlik bulunursa `200 OK` döner.

ID geçersizse veya kayıt bulunamazsa:

```json
{
  "error": {
    "message": "Event not found"
  }
}
```

HTTP Status: `404 Not Found`

### 8. POST /events

Yeni etkinlik oluşturur.

Örnek JSON:

```json
{
  "title": "Git Atölyesi",
  "category": "Atölye",
  "date": "20-12-2026",
  "time": "14:00",
  "location": "Bilgisayar Laboratuvarı 1",
  "description": "Git ve GitHub ile ilk adımlar.",
  "capacity": 30
}
```

Zorunlu alanlar:

- title
- category
- date

Başarılı olduğunda:

- HTTP Status: `201 Created`
- MongoDB otomatik `_id` oluşturur.
- `createdAt` ve `updatedAt` alanları oluşturulur.
- Oluşturulan etkinlik JSON olarak döndürülür.

Eksik veya geçersiz veri gönderildiğinde `400 Bad Request` döndürülür.

### 9. PATCH /events/:id

Mevcut etkinliği yalnızca gönderilen alanlar üzerinden günceller.

Örnek:

```text
PATCH http://localhost:3000/events/MONGODB_OBJECT_ID
```

Body:

```json
{
  "capacity": 55
}
```

Başarılı güncellemede:

- HTTP Status: `200 OK`
- Güncellenen kayıt yanıt olarak döndürülür.
- Yanıtta etkinliğin güncel değerleri bulunur.
- `updatedAt` otomatik güncellenir.

`runValidators: true` kullanılarak Mongoose doğrulamaları güncelleme sırasında çalıştırılır.

`returnDocument: "after"` kullanılarak güncellenmiş kayıt döndürülür.

PATCH hata durumları:

| Durum | HTTP Status |
|---|---|
| Boş body | 400 |
| Geçersiz kategori | 400 |
| Korunan alanı değiştirme | 400 |
| İzin verilmeyen alan | 400 |
| Bulunamayan kayıt | 404 |
| Geçersiz ID | 404 |

Korunan alanlar:

- `_id`
- `createdAt`
- `updatedAt`
- `__v`

### 10. DELETE /events/:id

MongoDB ObjectId ile etkinliği siler.

Örnek:

```text
DELETE http://localhost:3000/events/MONGODB_OBJECT_ID
```

Başarılı silme:

```text
HTTP Status: 204 No Content
```

Başarılı silme işleminde yanıt gövdesi gönderilmez.

Silinmiş veya bulunamayan kayıt için:

```json
{
  "error": {
    "message": "Event not found"
  }
}
```

HTTP Status: `404 Not Found`

## Hata Yönetimi

Hata yanıtlarında Sprint 8'de kullanılan JSON biçimi korunmuştur:

```json
{
  "error": {
    "message": "Server error"
  }
}
```

Mongoose doğrulama ve veri türü hataları uygun durumlarda `400 Bad Request` olarak döndürülür.

Bulunamayan kayıtlar `404 Not Found` döndürür.

Beklenmeyen sunucu hataları merkezi hata middleware'i tarafından karşılanır.

## Newman ve Postman Testleri

Postman koleksiyonu:

```text
requests/kampus-api.json
```

Hocanın Sprint 9 test koleksiyonu:

```text
https://webdersi.vercel.app/test.json
```

Newman global kurulumu:

```bash
npm install -g newman
```

Newman sürümünü kontrol etme:

```bash
newman --version
```

Hocanın koleksiyonunu çalıştırma:

```bash
newman run https://webdersi.vercel.app/test.json --reporters "cli,json" --reporter-json-export "./requests/run-results.json"
```

Test raporunun konumu:

```text
requests/run-results.json
```

### Sprint 9 Newman test sonucu

| Ölçüm | Sonuç |
|---|---:|
| Toplam istek | 18 |
| Başarısız istek | 0 |
| Toplam test | 45 |
| Başarısız test | 0 |
| Toplam hata | 0 |

**Sonuç: 18 istek, 45 test ve 0 hata.**

JSON raporu ayrıca kontrol edilmiştir.

## Kalıcılık Testi

MongoDB Atlas kullanıldığı için veriler RAM yerine veritabanında saklanır.

Kalıcılık testi:

1. POST /events ile yeni etkinlik oluşturulur.
2. Oluşturulan etkinliğin `_id` değeri alınır.
3. Sunucu kapatılır.
4. Sunucu tekrar başlatılır.
5. Aynı `_id` ile GET /events/:id isteği yapılır.
6. Etkinliğin hâlâ mevcut olduğu doğrulanır.

## Güvenlik

- Gerçek MongoDB bağlantısı `.env` dosyasında tutulur.
- `.env` GitHub'a gönderilmez.
- `.env.example` örnek değerler içerir.
- `node_modules` GitHub'a gönderilmez.
- Veritabanı şifresi kaynak koduna yazılmaz.
---

## Sprint 10 - Kimlik ve Yetki

Sprint 10'da kullanıcı kaydı, giriş, JWT tabanlı kimlik doğrulama ve etkinlik sahipliği kontrolü eklenmiştir.

### Kullanılan yeni paketler

- `bcryptjs`: Parolaları hash'lemek ve giriş sırasında karşılaştırmak için.
- `jsonwebtoken`: JWT token üretmek ve doğrulamak için.

### Yeni ortam değişkenleri

Yerel `.env` dosyasında aşağıdaki değişkenler bulunmalıdır:

```env
PORT=3000
STUDENT_NUMBER=YOUR_STUDENT_NUMBER
MONGODB_URI=mongodb://127.0.0.1:27017/kampus
JWT_SECRET=UZUN_RASTGELE_GIZLI_ANAHTAR
JWT_EXPIRES_IN=1h
```

`JWT_SECRET` uzun ve rastgele bir gizli anahtar olmalıdır. Gerçek değeri GitHub'a gönderilmemelidir. `JWT_EXPIRES_IN` token'ın geçerlilik süresini belirler; örneğin `1h`, bir saat anlamına gelir.

Sunucu başlatılırken `JWT_SECRET` veya `JWT_EXPIRES_IN` tanımlı değilse uygulama hata vererek durur. Kod içerisinde varsayılan gizli anahtar kullanılmaz. `.env.example` dosyasında gerçek olmayan örnek değerler bulunur.

### Kullanıcı modeli

Kullanıcı modeli `src/models/user-model.js` dosyasındadır.

| Alan | Açıklama |
|---|---|
| `name` | Kullanıcı adı |
| `email` | Benzersiz, küçük harfe dönüştürülmüş ve kırpılmış e-posta |
| `passwordHash` | Hash'lenmiş parola |
| `createdAt` | Oluşturulma zamanı |
| `updatedAt` | Güncellenme zamanı |

Parolalar veritabanında düz metin olarak saklanmaz. `bcryptjs` ile hash'lenir. `passwordHash` ve `__v` alanları kullanıcı JSON yanıtlarında gösterilmez.

### Kimlik doğrulama endpoint'leri

| Method | Endpoint | Açıklama | Başarılı yanıt |
|---|---|---|---|
| POST | `/auth/register` | Kullanıcı kaydı | 201 |
| POST | `/auth/login` | Kullanıcı girişi | 200 |
| GET | `/auth/me` | Token sahibini getirir | 200 |

#### 1. POST /auth/register

Yeni kullanıcı oluşturur.

Örnek istek:

```json
{
  "name": "Ayşe",
  "email": "ayse@ornek.com",
  "password": "gizli123"
}
```

Başarılı kayıt `201 Created` döndürür. Eksik veya geçersiz alanlar ve 6 karakterden kısa parolalar `400 Bad Request`; daha önce kayıtlı e-posta `409 Conflict` döndürür. Yanıtta parola veya `passwordHash` bulunmaz.

#### 2. POST /auth/login

Kullanıcı e-posta ve parola ile giriş yapar.

Örnek istek:

```json
{
  "email": "ayse@ornek.com",
  "password": "gizli123"
}
```

Başarılı giriş `200 OK` ve `{ "token": "...", "user": { ... } }` biçiminde yanıt döndürür. Token alanının adı `token` şeklindedir. Yanlış parola ve kayıtlı olmayan e-posta aynı `401 Unauthorized` durum kodunu ve aynı hata mesajını döndürür.

JWT payload içerisinde kullanıcının kimliği `sub` alanında bulunur. Token `process.env.JWT_SECRET` ile imzalanır ve `process.env.JWT_EXPIRES_IN` süresine göre geçerlilik kazanır.

#### 3. GET /auth/me

Giriş yapan kullanıcıyı getirir. İstek başlığında şu biçimde token gönderilmelidir:

```text
Authorization: Bearer JWT_TOKEN
```

Geçerli token ile `200 OK` döndürür. Token yoksa, Bearer biçimi hatalıysa, token bozuksa, başka bir secret ile imzalanmışsa veya süresi dolmuşsa `401 Unauthorized` döndürür.

### JWT middleware

Middleware `src/middleware/auth.js` dosyasındadır. Authorization başlığındaki Bearer token'ı `jwt.verify` ile doğrular. Doğrulama başarılıysa kullanıcı kimliğini `req.user.id` alanına aktarır ve isteğin devam etmesine izin verir. Geçersiz token durumunda `401 Unauthorized` döndürür.

### Etkinlik sahipliği ve korumalı rotalar

Her etkinliğin `owner` alanı vardır. Bu alan zorunlu bir ObjectId'dir ve `User` modeline referans verir.

Yeni etkinlik oluşturulurken owner istek body'sinden alınmaz; doğrulanmış token içindeki kullanıcı kimliğinden belirlenir. Aşağıdaki yazma işlemleri JWT gerektirir:

| Method | Endpoint | Yetki |
|---|---|---|
| POST | `/events` | Giriş yapmış kullanıcı |
| PATCH | `/events/:id` | Yalnızca etkinliğin sahibi |
| DELETE | `/events/:id` | Yalnızca etkinliğin sahibi |

GET endpoint'leri herkese açıktır ve token gerektirmez.

Güncelleme ve silme işlemlerinde önce etkinlik bulunur. Kayıt yoksa `404 Not Found`; kayıt başka kullanıcıya aitse `403 Forbidden` döndürülür. Etkinlik sahibi başarılı PATCH işleminde `200 OK`, başarılı DELETE işleminde `204 No Content` alır. `owner` alanı PATCH ile değiştirilemez.

### Seed işlemi

Seed çalıştırıcısı `src/seed.js` dosyasındadır. `npm run seed` komutu:

1. Mevcut etkinlikleri ve kullanıcıları siler.
2. Rastgele parolalı bir seed kullanıcısı oluşturur.
3. Seed kullanıcısının parolasını hash'leyerek saklar.
4. Altı örnek etkinliğin tamamına seed kullanıcısının ID değerini owner olarak atar.

**Önemli:** Seed işlemi mevcut kullanıcı ve etkinlik kayıtlarını siler. Çalıştırmadan önce bu durum dikkate alınmalıdır. Seed kullanıcısının parolası rastgele oluşturulur ve kullanıcıya açıklanmaz.

```bash
npm run seed
```

### Sprint 10 test senaryoları

Aşağıdaki senaryolar geliştirme sırasında manuel olarak kontrol edilmiştir:

| Test | Sonuç |
|---|---|
| Yeni kullanıcı kaydı | 201 |
| Aynı e-posta ile tekrar kayıt | 409 |
| Eksik kayıt alanı | 400 |
| 6 karakterden kısa parola | 400 |
| Doğru bilgilerle giriş | 200 |
| Yanlış parola ve kayıtlı olmayan e-posta | Aynı mesajla 401 |
| Token olmadan `/auth/me` | 401 |
| Bearer öneki olmadan token | 401 |
| Bozuk token | 401 |
| Başka secret ile imzalanmış token | 401 |
| Süresi dolmuş token | 401 |
| Token olmadan etkinlik oluşturma | 401 |
| Body'de sahte owner gönderme | Token sahibinin ID'si kullanılır |
| Başka kullanıcının etkinliğini güncelleme | 403 |
| Başka kullanıcının etkinliğini silme | 403 |
| Etkinlik sahibinin güncelleme işlemi | 200 |
| Etkinlik sahibinin silme işlemi | 204 |
| Silinen etkinliği tekrar GET ile isteme | 404 |

### Güvenlik kontrolleri

- Gerçek `.env` dosyası `.gitignore` içerisinde tutulur ve Git tarafından takip edilmez.
- Gerçek JWT secret kaynak koda yazılmaz; `process.env.JWT_SECRET` üzerinden okunur.
- JWT secret veya geçerlilik süresi tanımlı değilse sunucu başlatılmaz.
- Kodda varsayılan/yedek secret kullanılmaz.
- Token doğrulamasında `jwt.decode` yerine `jwt.verify` kullanılır.
- Kullanıcı parolaları hash'lenerek saklanır.
- Kullanıcı yanıtlarında `passwordHash` gösterilmez.
- Etkinlik sahibi token üzerinden belirlenir.
- Kullanıcılar yalnızca kendilerine ait etkinlikleri güncelleyebilir veya silebilir.

### Sprint 10 dosya yapısına eklenen dosyalar

```text
src/
├── controllers/
│   └── auth-controller.js
├── middleware/
│   └── auth.js
├── models/
│   └── user-model.js
└── routes/
    └── auth-routes.js
```

Sprint 10 kapsamında ayrıca aşağıdaki dosyalar güncellenmiştir:

- `src/app.js`
- `src/server.js`
- `src/seed.js`
- `src/models/event-model.js`
- `src/controllers/event-controller.js`
- `src/routes/event-routes.js`
- `.env.example`
- `package.json` ve `package-lock.json`

### Sprint 10 Newman testi

Test koleksiyonu: requests/sprint10-auth.json

Sonuç: 26 istek, 36 assertion, 0 başarısız test.
