# Yöremio Arayüz

Yöremio frontend arayüzü; Next.js, TypeScript, Tailwind CSS ve shadcn/ui bileşen düzeniyle hazırlanmıştır.

## Başlangıç

Geliştirme sunucusu:

```bash
npm run dev
```

Tarayıcıda [http://localhost:3000](http://localhost:3000) adresini açın.

Backend varsayılan adresi `.env.example` içinde:

```bash
NEXT_PUBLIC_API_BASE_URL=https://yoremio.onrender.com
```

## İçerik

- Public ürün keşfi, kategori/arama/stok/sıralama filtreleri.
- Ürün detayında fiyat, stok, satıcı güven skoru, favori, talep ve chat aksiyonları.
- Alıcı paneli, satıcı paneli ve SignalR chat arayüz iskeleti.
- API envelope, auth header, media URL ve multipart ürün formu için `src/lib/api.ts`.
- SEO metadata, Open Graph, robots, sitemap ve Product/ItemList JSON-LD.

## Komutlar

```bash
npm run dev
npm run build
npm run lint
```

Logo ve ürün görselleri `public/` altında yerel asset olarak durur. Backend gerçek medya URL'leri relative döndüğünde `mediaUrl()` API base URL ile birleştirir.

## Güncel arayüz ve tasarım

Aktif arayüz bu Next.js projesidir (`Yoremio Arayüz`). Kardeş `yoremio` klasörü Angular ile hazırlanmış eski uygulamadır.

Yeni görünüm; mevcut Yöremio logosunu ve yeşil rengini, sıcak açık zeminler, serif başlıklar, fotoğraflı kategoriler ve sade ürün kartlarıyla birleştirir. Ana sayfa, keşif, alıcı/satıcı/yönetici panelleri ve hesap ekranları ortak bileşenleri kullanır.

- Şifre yenileme: giriş ekranındaki **Şifremi unuttum** bağlantısı; e-posta, altı haneli kod ve yeni şifre adımları. Güncel backend üzerindeki `/api/Auth/forgot-password` ve `/api/Auth/reset-password` uçlarını kullanır.
- Demo hesap kısayolları yalnızca geliştirme ortamında gösterilir.
- Ürün, üretici, yorum, stok ve güven bilgileri API verisinden gelir; pazarlama görselleri gerçek ürün kaydı olarak sunulmaz.
- API sözleşmesinin güncel kopyası `API_DOCUMENTATION.md` dosyasındadır.

## GitHub ve canlı yayın

Asıl arayüz deposu: [FurpaSerdal/yoremio](https://github.com/FurpaSerdal/yoremio). `origin` bu depoyu izler. Vercel, `main` dalını üretime dağıtır: [yoremio.vercel.app](https://yoremio.vercel.app).

Ürün kartları ve yükleme durumları `catalog-card.tsx` içinde ortaktır. Yerleşim, boşluklar ve responsive kurallar `redesign.css`; ürün kartına özel stiller `catalog-card.module.css` içindedir. Dialoglar `use-dialog.ts` ile odak yönetimi, Escape ile kapanma ve arka plan kaydırma kilidi kullanır.
