# seyri-harem-frontend

Seyr-i Harem Turizm'in ziyaretçi sitesi ve admin paneli: React 19 + Vite + TypeScript + Tailwind CSS v4. Ziyaretçi turları ve fiyatları görür, üye olarak ya da misafir olarak **rezervasyon** yapar, bir **referans kodu** alır ve ödeme için WhatsApp'tan ulaşır. Admin `/admin` altındaki panelden rezervasyonları, doluluğu, yolcuları ve ödemeleri yönetir.

Tasarım ölçütü: modern ve profesyonel; şablon ya da yapay zekâ üretimi izlenimi vermez. Her UI işi `../seyri-harem-docs/design/principles.md` kontrol listesinden geçer.

Commit ve PR metinlerine Claude etiketi eklenmez (`Co-Authored-By: Claude`, `Claude-Session`, "Generated with Claude Code" yasak).

Kararlar, tasarım ve faz promptları `../seyri-harem-docs` reposundadır. Bir faza başlamadan önce oradaki promptu oku: `prompts/frontend/phase-NN-*.md`. Prompt adımları sırasıyla uygulanır; her adım bir commit'tir.

## Kalite kapısı

Her commit'ten önce yeşil olmalı:

```
npm run lint && npm run typecheck && npm test && npm run format:check
```

Bir UI değişikliği ayrıca `npm run dev` ile 375 px ve 1440 px genişlikte tarayıcıda kontrol edilir. Definition of Done ve git kuralları: `../seyri-harem-docs/workflow.md`.

## Mimari (ADR-0002, ADR-0004)

```
src/app/              ziyaretçi uygulama kabuğu: provider'lar, router, layout
src/features/         ziyaretçi iş alanları: home, tours, packages, booking, auth, account,
                      guides, faq, about, contact, legal
  <feature>/api  model  ui  pages  index.ts
src/admin/            admin kabuğu (/admin, ayrı lazy bundle)
  features/<ad>/      dashboard, calendar, bookings, tours, manifest, rooming, payments, customers,
                      content, settings
src/entities/         iki tarafın paylaştığı alan modelleri ve saf hesaplar: tour, room, extra,
                      booking, passenger, payment, user (müsaitlik, fiyatlama, durum geçişi)
src/shared/           iş alanından bağımsız: ui, api, lib, hooks, config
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
- Kodda yol metni yazılmaz. Her sayfanın bir rota anahtarı vardır; yol tablosu `shared/config/routes.ts` içindedir. Linkler `href('tourDetail', { slug })` ve `LocalizedLink` ile üretilir. Yeni sayfa = tabloya her etkin dil için bir satır.

## Veri

- UI veriyi yalnızca feature'ın `api/` klasöründeki TanStack Query hook'larından alır; `fetch` bileşen içinde çağrılmaz.
- Hook'lar `shared/api` adaptörünü kullanır: `VITE_API_MODE=mock` fixture'ları (`src/mocks/`), `http` Laravel API'sini (`/api/v1`) okur. Mock verinin şekli backend sözleşmesiyle aynı tutulur (`../seyri-harem-docs/api-contract.md`, Faz 3'te eklenir).
- Telefon, WhatsApp, adres, e-posta ve sosyal linkler yalnızca `shared/config/site.ts` içinde tanımlanır; `tel:` ve `wa.me` linkleri bu dosyadan üretilir.
- Tarih ve para birimi `Intl` ile `tr-TR` biçiminde gösterilir. Geçmiş tarihli turlar listelerde gösterilmez.
- Rezervasyon durumları, referans kodu biçimi ve ödeme talimatı tipleri `../seyri-harem-docs/adr/0003-booking-and-payment.md`; takvim, oda modu (`selectable` / `fixed`), oda envanteri ve müsaitlik kuralları `../seyri-harem-docs/adr/0005-hotel-style-booking-and-rooms.md` dosyasındadır. Müsaitlik ve fiyat yalnızca `entities` içindeki saf fonksiyonlarla hesaplanır; site ve admin aynı fonksiyonu kullanır. Ödeme adımı `instruction.type` değerine göre bir bileşen kayıt tablosundan çizilir; yeni ödeme yöntemi = yeni bileşen + kayıt.
- Oturum sunucudaki HttpOnly çerezdedir (Sanctum). Token veya kişisel veri `localStorage`'a yazılmaz; mock adaptör taslak aşamasında istisnadır.
- `/admin` rota koruması yalnızca kullanıcı deneyimi içindir; asıl yetki kontrolü backend'dedir.

## Stil ve metin

- Renk, font, yarıçap ve gölge yalnızca tasarım token'larından gelir (`bg-surface`, `text-ink`, `bg-accent`…). Token tablosu: `../seyri-harem-docs/design/design-tokens.md`. Tema `<html data-theme="haremeyn|europe">` ile seçilir.
- Görünen her metin `src/locales/tr/*.json` dosyalarındadır ve `useTranslation` ile okunur; bileşende Türkçe metin yazılmaz.
- Animasyonlar `prefers-reduced-motion` ayarına uyar.

## Erişilebilirlik ve SEO

- Sayfa başına tek `h1`, sıralı başlıklar, semantik landmark'lar (`header`, `nav`, `main`, `footer`).
- Her görselde anlamlı `alt` (dekoratifse `alt=""`); ekranın altındaki görseller `loading="lazy"`, hero görseli `fetchpriority="high"`.
- Her rota kendi title, description ve canonical etiketini ayarlar.

## Test

Vitest + Testing Library. Test dosyası test ettiği dosyanın yanında durur (`TourCard.test.tsx`). Davranışı kullanıcı gözünden test et: rollerle (`getByRole`) sorgula, uygulama detayını değil.
