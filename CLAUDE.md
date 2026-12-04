# seyri-harem-frontend

Seyr-i Harem Turizm'in ziyaretçi sitesi ve admin paneli: React 19 + Vite + TypeScript + Tailwind CSS v4. Ziyaretçi turları ve fiyatları görür, üye olarak ya da misafir olarak **rezervasyon** yapar, bir **referans kodu** alır ve ödeme için WhatsApp'tan ulaşır. Admin `/admin` altındaki panelden rezervasyonları, doluluğu, yolcuları ve ödemeleri yönetir.

Tasarım ölçütü: modern ve profesyonel; şablon ya da yapay zekâ üretimi izlenimi vermez. Her UI işi `../seyri-harem-docs/design/principles.md` kontrol listesinden geçer.

Commit ve PR metinlerine Claude etiketi eklenmez (`Co-Authored-By: Claude`, `Claude-Session`, "Generated with Claude Code" yasak).

Kararlar, tasarım ve faz promptları `../seyri-harem-docs` reposundadır. Bir faza başlamadan önce oradaki promptu oku: `prompts/frontend/phase-NN-*.md`. Prompt adımları sırasıyla uygulanır; her adım bir commit'tir.

## Kalite kapısı

Her commit'ten önce yeşil olmalı:

```
npm run check
```

`check` build almaz; `sitemap.xml` ve paket boyutu için ayrıca `npm run build` çalıştırılır.

Bir UI değişikliği ayrıca `npm run dev` ile 375 px ve 1440 px genişlikte tarayıcıda kontrol edilir. Definition of Done ve git kuralları: `../seyri-harem-docs/workflow.md`.

## Mimari (ADR-0002, ADR-0004)

```
src/app/              ziyaretçi uygulama kabuğu: provider'lar, router, layout
src/features/         ziyaretçi iş alanları: home, tours, booking, auth, account,
                      guides, faq, about, contact, legal, team, gallery, groups
                      (paketler Faz 2'de tours içine taşındı)
  <feature>/api  model  ui  pages  index.ts
src/admin/            admin kabuğu (/admin, ayrı lazy bundle)
  features/<ad>/      dashboard, calendar, bookings, tours, manifest, rooming, payments, customers,
                      content, settings
src/entities/         iki tarafın paylaştığı alan modelleri ve saf hesaplar: tour, booking,
                      passenger, payment, user, content, lead (müsaitlik, fiyatlama, durum geçişi)
  api/                API istemcisi (mock/http adaptör) ve ortak TanStack Query hook'ları
src/shared/           iş alanından bağımsız: ui, lib, hooks, config, routing, i18n, seo
src/locales/tr/       görünen metinler
src/styles/           tokens.css (tema token'ları)
src/mocks/            mock adaptörün fixture'ları
```

Bağımlılık yönü: `app`, `admin` → `features`, `admin/features` → `entities` → `shared`.

- Bir feature'a dışarıdan yalnızca public API'si (`@/features/<ad>`, `@/admin/features/<ad>`, yani `index.ts`) üzerinden erişilir. Feature içinde göreli import kullanılır.
- Ziyaretçi ve admin tarafı birbirini import etmez; ikisinin de ihtiyaç duyduğu tip, şema ve hesap (fiyat, doluluk, durum geçişi) `entities/` içine konur.
- Sınırlar `.oxlintrc.json` içindeki `no-restricted-imports` kuralıyla denetlenir. oxlint'te `patterns` için `group` glob'u çalışmaz, `regex` kullan. Bir `overrides` bloğu kuralı tümden değiştirdiği için derin import desenleri her blokta tekrar yer alır.
- `@/` alias'ı `src/`'yi gösterir.

## Rotalar

Kural: `../seyri-harem-docs/adr/0006-localized-routes.md`.

- Ziyaretçi yolları **dile göre yerelleştirilir**: TR ön eksiz ve Türkçe (`/umre-turlari/:slug`), diğer diller ön ekli (`/en/tours/:slug`). Admin yolları her zaman İngilizce ve ön eksizdir (`/admin/bookings`). Query parametre adları dilden bağımsız İngilizcedir (`?month=`, `?step=`, `?returnTo=`).
- Kodda yol metni yazılmaz. Her sayfanın bir rota anahtarı vardır; yol tablosu `shared/routing/routes.ts` içindedir. Linkler `href('tourDetail', { slug })` ve `LocalizedLink` ile üretilir. Yeni sayfa = tabloya her etkin dil için bir satır.

## Veri

- UI veriyi yalnızca `@/entities/api` içindeki TanStack Query hook'larından alır; `fetch` bileşen içinde çağrılmaz. API istemcisi alan tiplerini kullandığı için `shared` değil `entities` katmanındadır.
- Adaptör `VITE_API_MODE` ile seçilir ve ilk çağrıda lazy yüklenir: `mock` fixture'ları (`src/mocks/`), `http` Laravel API'sini (`/api/v1`) okur. Mock veri ilk yükleme paketine girmemeli. Mock verinin şekli backend sözleşmesiyle aynı tutulur (`../seyri-harem-docs/api-contract.md`, Faz 6'da eklenir).
- Telefon, WhatsApp, adres, e-posta ve sosyal linklerin varsayılanı yalnızca `shared/config/site.ts` içinde tanımlanır. Panelden değiştirilen değerler site ayarlarındadır (`settings.contact`); bileşenler bunları `useSiteContact()` ile okur. `tel:` ve `wa.me` linkleri yalnızca `site.ts` içindeki yardımcılarla (`telHref(contact)`, `whatsappHref(mesaj, contact)`) üretilir.
- Tarih ve para birimi `Intl` ile `tr-TR` biçiminde gösterilir. Geçmiş tarihli turlar listelerde gösterilmez.
- Rezervasyon durumları, referans kodu biçimi ve ödeme talimatı tipleri `../seyri-harem-docs/adr/0003-booking-and-payment.md`; takvim, oda modu (`selectable` / `fixed`), oda envanteri ve müsaitlik kuralları `../seyri-harem-docs/adr/0005-hotel-style-booking-and-rooms.md` dosyasındadır. Müsaitlik ve fiyat yalnızca `entities` içindeki saf fonksiyonlarla hesaplanır; site ve admin aynı fonksiyonu kullanır. Ödeme adımı `instruction.type` değerine göre bir bileşen kayıt tablosundan çizilir; yeni ödeme yöntemi = yeni bileşen + kayıt.
- Oturum sunucudaki HttpOnly çerezdedir (Sanctum). Token veya kişisel veri `localStorage`'a yazılmaz; mock adaptör taslak aşamasında istisnadır.
- `/admin` rota koruması yalnızca kullanıcı deneyimi içindir; asıl yetki kontrolü backend'dedir.

## Stil ve metin

- Renk, font, yarıçap ve gölge yalnızca tasarım token'larından gelir (`bg-surface`, `text-ink`, `bg-accent`…). Token tablosu: `../seyri-harem-docs/design/design-tokens.md`. Tek tema vardır (Faz 2): Haremeyn renkleri, Geist ve büyük harf kalın başlıklar.
- Görünen her metin `src/locales/tr/<namespace>.json` dosyalarındadır ve `useTranslation` ile okunur; bileşende Türkçe metin yazılmaz. Yeni namespace `shared/i18n/resources.ts` içine eklenir. Trans etiketlerinde HTML eleman adı (`<link>`) kullanma, `<notice>` gibi bir ad seç.
- Animasyonlar `prefers-reduced-motion` ayarına uyar.

## Erişilebilirlik ve SEO

- Sayfa başına tek `h1`, sıralı başlıklar, semantik landmark'lar (`header`, `nav`, `main`, `footer`).
- Her görselde anlamlı `alt` (dekoratifse `alt=""`); ekranın altındaki görseller `loading="lazy"`, hero görseli `fetchpriority="high"`.
- Sayfa başına tam bir `<PageMeta>` (title, description, canonical, hreflang, JSON-LD). Varsayılanı `app/layouts/RouteMeta` rota anahtarından basar; dinamik başlıklı ya da 404 gösterebilen sayfalar `RouteMeta` içindeki `OWN_META` listesine eklenir ve kendi `PageMeta`'sını basar. Kişisel ve işlem sayfaları `noindex`.

## Test

Vitest + Testing Library. Test dosyası test ettiği dosyanın yanında durur. Davranışı kullanıcı gözünden test et: rollerle (`getByRole`) sorgula, uygulama detayını değil.

- Sayfa testleri `@/test/renderRoute` ile gerçek rota ağacını render eder. Sayfalar lazy yüklenir: `findBy…` ile bekle.
- Test ortamında "bugün" 30 Kasım 2026'ya sabittir (`src/test/setup.ts`); mock veritabanı ve tarayıcı deposu her testten sonra sıfırlanır.
- Footer da `h2` başlıklar içerir ("İletişim" gibi); bir adımın yüklendiğini başlıkla değil, o adımın form alanıyla bekle.

## Geliştirme ortamı

- Windows'ta dosyayı `cat > dosya` ile yazmak Vite HMR'ı bozabilir (boş dosya görülür, eski modül önbellekte kalır). Dosyaları tek seferde yaz; sayfa "does not provide an export" hatası verirse dev sunucusunu yeniden başlat.
