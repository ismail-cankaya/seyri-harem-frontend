# seyri-harem-frontend

Seyr-i Harem Turizm'in ziyaretçi sitesi: React 19 + Vite + TypeScript + Tailwind CSS v4. Sitenin tek hedefi ziyaretçiyi **umre talebine** (başvuru formu veya WhatsApp) götürmektir; her sayfa bu hedefe bir tıkla ulaşır.

Kararlar, tasarım ve faz promptları `../seyri-harem-docs` reposundadır. Bir faza başlamadan önce oradaki promptu oku: `prompts/frontend/phase-NN-*.md`. Prompt adımları sırasıyla uygulanır; her adım bir commit'tir.

## Kalite kapısı

Her commit'ten önce yeşil olmalı:

```
npm run lint && npm run typecheck && npm test && npm run format:check
```

Bir UI değişikliği ayrıca `npm run dev` ile 375 px ve 1440 px genişlikte tarayıcıda kontrol edilir. Definition of Done ve git kuralları: `../seyri-harem-docs/workflow.md`.

## Mimari (ADR-0002)

```
src/app/        uygulama kabuğu: provider'lar, router, layout
src/features/   iş alanları: home, tours, packages, inquiry, faq, knowledge, about, contact, legal
  <feature>/api  model  ui  pages  index.ts
src/shared/     iş alanından bağımsız: ui, api, lib, hooks, config
src/locales/tr/ görünen metinler
src/styles/     tokens.css (tema token'ları)
src/mocks/      mock adaptörün fixture'ları
```

- Bir feature'a dışarıdan yalnızca `@/features/<ad>` (o feature'ın `index.ts` dosyası) üzerinden erişilir. Feature içinde göreli import kullanılır.
- `shared/` yalnızca kendini ve harici paketleri import eder.
- Bu iki sınır `.oxlintrc.json` içindeki `no-restricted-imports` kuralıyla denetlenir; oxlint'te `patterns` için `group` glob'u çalışmaz, `regex` kullan.
- `@/` alias'ı `src/`'yi gösterir.

## Veri

- UI veriyi yalnızca feature'ın `api/` klasöründeki TanStack Query hook'larından alır; `fetch` bileşen içinde çağrılmaz.
- Hook'lar `shared/api` adaptörünü kullanır: `VITE_API_MODE=mock` fixture'ları (`src/mocks/`), `http` Laravel API'sini (`/api/v1`) okur. Mock verinin şekli backend sözleşmesiyle aynı tutulur (`../seyri-harem-docs/api-contract.md`, Faz 3'te eklenir).
- Telefon, WhatsApp, adres, e-posta ve sosyal linkler yalnızca `shared/config/site.ts` içinde tanımlanır; `tel:` ve `wa.me` linkleri bu dosyadan üretilir.
- Tarih ve para birimi `Intl` ile `tr-TR` biçiminde gösterilir. Geçmiş tarihli turlar listelerde gösterilmez.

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
