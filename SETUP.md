# PEI — Kurulum Kılavuzu (Ücretsiz)

## 1. GitHub'a Yükle

```bash
cd "Moodle Alternatif"
git init
git add .
git commit -m "feat: PEI Phase 1 — monorepo, schema, seed, questions API, quiz engine, AI tutor"
git remote add origin https://github.com/topeducationsolutions/newmoodle.git
git push -u origin main
```

---

## 2. Supabase (Veritabanı — ÜCRETSİZ)

1. https://supabase.com → "New Project" → isim: `pei-db`
2. **Settings → Database → Connection String** → "Transaction" sekmesi
3. URL'yi kopyala → `.env` dosyasına yapıştır:

```env
DATABASE_URL="postgresql://postgres.XXXX:ŞIFRE@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.XXXX:ŞIFRE@aws-0-eu-central-1.pooler.supabase.com:5432/postgres"
```

4. **Storage bucket oluştur** (ZIP görselleri için):
   - Supabase → **Storage** → "New bucket" → isim: `question-images` → Public: ✅ açık

5. Şemayı oluştur:
```bash
cd packages/database
npx prisma db push
npx ts-node prisma/seed.ts
```

---

## 3. Hostinger — NestJS API Deploy (ZATEN ÖDENMİŞ)

### 3a. Hostinger hPanel'de Node.js Uygulaması Oluştur

1. **hPanel** → sol menü → **Node.js** (veya "Website" → "Node.js")
2. **"Create Application"** tıkla:
   - Node.js version: `22.x`
   - Application root: `apps/api`
   - Application URL: `api.topeducationsolutions.com` (subdomain)
   - Application startup file: `dist/main.js`
3. **"Create"** → uygulama oluşturulur

### 3b. Kodu Hostinger'a Yükle

**Git yöntemi (önerilen):**
```bash
# Hostinger hPanel → Git → repo bağla
# veya SSH ile:
ssh u665508599@145.223.77.98
cd ~/domains/api.topeducationsolutions.com
git clone https://github.com/topeducationsolutions/topeducation-ai-agents.git .
cd apps/api
npm install
npm run build    # → dist/ klasörü oluşur
```

**FTP yöntemi:**
- FTP: `ftp://145.223.77.98` | user: `u665508599@crosslaneglobal.com`
- `apps/api/dist/` klasörünü yükle
- `apps/api/node_modules/` klasörünü yükle (veya sunucuda `npm install`)

### 3c. Environment Variables Ekle

hPanel → Node.js → uygulamana tıkla → **"Environment Variables"**:
```
DATABASE_URL    = postgresql://...supabase...
DIRECT_URL      = postgresql://...supabase...
ANTHROPIC_API_KEY = sk-ant-...
NEXTAUTH_SECRET = (rastgele 32 karakter)
PORT            = 3001
NODE_ENV        = production
```

### 3d. Subdomain Oluştur

hPanel → **Domains** → **Subdomains** → `api.topeducationsolutions.com` ekle
→ Bunu Hostinger Node.js uygulamanına yönlendir

### 3e. Uygulamayı Başlat

hPanel → Node.js → **"Restart"** → yeşil ✅ görünce hazır

API URL: `https://api.topeducationsolutions.com`

---

## 4. Vercel (Frontend — ÜCRETSİZ)

1. https://vercel.com → "Add New Project" → GitHub'dan seç
2. Root Directory: `apps/web`
3. Environment Variables:
   - `NEXT_PUBLIC_API_URL` = `https://api.topeducationsolutions.com`
   - `NEXTAUTH_SECRET`
4. Deploy → `https://pei.vercel.app` gibi bir URL alırsın

Özel domain: Settings → Domains → `topeducationsolutions.com` ekle

---

## 5. GitHub Secrets (CI/CD için)

Settings → Secrets → Actions:
- `DATABASE_URL`
- `DIRECT_URL`
- `ANTHROPIC_API_KEY`
- `HOSTINGER_SSH_HOST` = `145.223.77.98`
- `HOSTINGER_SSH_USER` = `u665508599`
- `HOSTINGER_SSH_KEY` (hPanel → SSH Keys'den oluştur)
- `VERCEL_TOKEN` (vercel.com/account)
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

---

## 6. Yerel Geliştirme

```bash
# .env.local dosyası oluştur
cp .env.example .env.local
# Değerleri doldur

# Bağımlılıkları yükle
npm install

# Veritabanı şemasını oluştur
npm run db:push

# Seed verilerini yükle
npm run db:seed

# Geliştirme sunucularını başlat
npm run dev
# → Frontend: http://localhost:3000
# → API:      http://localhost:3001
```

---

## Ücret Durumu

| Servis | Plan | Ücret |
|--------|------|-------|
| Supabase | Free | $0/ay — 500MB DB, 50K auth |
| Hostinger | Mevcut plan | $0 — zaten ödüyorsun ✅ |
| Vercel | Hobby | $0/ay — sınırsız deploy |
| Anthropic | Pay-as-you-go | ~$5-10/ay (düşük kullanımda) |
| **Toplam** | | **~$5-10/ay** |

---

## Mevcut Routes

### Frontend (Next.js)
- `/` — Ana sayfa
- `/question-bank` — Soru bankası + filtreleme
- `/quiz` — Quiz motoru (4 mod)
- `/dashboard` — Öğrenci dashboard

### API (NestJS)
- `GET /api/questions` — Soru listesi
- `GET /api/questions/topics` — Konu listesi
- `POST /api/quiz/start` — Quiz başlat
- `POST /api/quiz/:id/answer` — Cevap gönder
- `POST /api/ai/hint` — AI ipucu al (Haiku, ucuz)
- `POST /api/ai/explain` — Yanlış cevap açıklaması
- `POST /api/auth/login` — Giriş
- `POST /api/auth/register` — Kayıt
