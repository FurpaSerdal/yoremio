"use client";

import Image from "next/image";
import { useMemo } from "react";
import { CatalogCard, CatalogSkeleton } from "./catalog-card";
import { MarketplaceIntro, MarketplaceCategories } from "@/components/yoremio/marketplace-intro";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Compass,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Store,
  Truck,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  MobileBottomNav,
  PanelHeader,
  PromiseBar,
  PublicHeader,
  SiteFooter,
} from "@/components/yoremio/ui-kit";
import {
  hasRole,
  ortakAlimStatusMeta,
  sellerCoverImage,
  type AuthState,
  type LoadState,
  type Screen,
  type SortKey,
} from "@/components/yoremio/types";
import type {
  CategoryDto,
  FeaturedSellerDto,
  OriginDto,
  OrtakAlimDto,
  PlanliGonderimDto,
  ProductDto,
  SellerProfileDto,
} from "@/lib/api";
import { formatPrice, formatShortDate } from "@/lib/utils";

const workflowSteps = [
  {
    step: "01",
    icon: Compass,
    title: "Yöresel Ürünü Keşfet",
    description: "Şehir, ilçe, kategori ve doğrulanmış üretici filtreleriyle gerçek ürünleri incele.",
    tone: "bg-emerald-50 text-primary border-emerald-200/80",
  },
  {
    step: "02",
    icon: ClipboardList,
    title: "İhtiyacına Göre Talep Aç",
    description: "İstediğin miktarı ve sana özel notunu doğrudan üreticiye ilet.",
    tone: "bg-amber-50 text-amber-700 border-amber-200/80",
  },
  {
    step: "03",
    icon: Sparkles,
    title: "Fiyat Teklifi Al",
    description: "Üreticiden gelen güncel birim fiyat tekliflerini değerlendir, kabul ya da reddet.",
    tone: "bg-lime-50 text-lime-700 border-lime-200/80",
  },
  {
    step: "04",
    icon: MessageCircle,
    title: "Canlı Sohbet ile Anlaş",
    description: "Anlık sohbet üzerinden detayları netleştir, güven puanlı üreticiyle doğrudan anlaş.",
    tone: "bg-sky-50 text-sky-700 border-sky-200/80",
  },
] as const;

export function HomeScreen({
  authUser,
  sellerProfile,
  notificationUnreadCount,
  unreadMessageCount,
  categories,
  products,
  origins,
  origin,
  onOriginChange,
  onClearFilters,
  totalProducts,
  featuredSellers,
  planliGonderimler = [],
  ortakAlimlar = [],
  cities = [],
  selectedDeliveryCity = "",
  productsState,
  favoriteIds,
  selectedCategoryId,
  verifiedOnly,
  sort,
  query,
  favoritesEnabled = true,
  onSelectCategory,
  onDeliveryCityChange,
  onToggleVerifiedOnly,
  onSelectSort,
  onQueryChange,
  onOpenProduct,
  onOpenStorefront,
  onToggleFavorite,
  onOpenOpenMarketModal,
  onJoinOrtakAlim,
  onNavigate,
  onLogout,
  onRetry,
}: {
  authUser: AuthState | null;
  sellerProfile?: SellerProfileDto | null;
  notificationUnreadCount: number;
  unreadMessageCount?: number;
  categories: CategoryDto[];
  products: ProductDto[];
  origins: OriginDto[];
  origin: string;
  onOriginChange: (city: string) => void;
  onClearFilters: () => void;
  totalProducts: number;
  featuredSellers: FeaturedSellerDto[];
  planliGonderimler?: PlanliGonderimDto[];
  ortakAlimlar?: OrtakAlimDto[];
  cities?: string[];
  selectedDeliveryCity?: string;
  productsState: LoadState;
  favoriteIds: Set<number>;
  selectedCategoryId: number | null;
  verifiedOnly: boolean;
  sort: SortKey;
  query: string;
  favoritesEnabled?: boolean;
  onSelectCategory: (categoryId: number | null) => void;
  onDeliveryCityChange?: (city: string) => void;
  onToggleVerifiedOnly: (value: boolean) => void;
  onSelectSort: (value: SortKey) => void;
  onQueryChange: (value: string) => void;
  onOpenProduct: (product: ProductDto) => void;
  onOpenStorefront: (saticiId: string) => void;
  onToggleFavorite: (productId: number) => void;
  onOpenOpenMarketModal?: () => void;
  onJoinOrtakAlim?: (campaign: OrtakAlimDto) => void;
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
  onRetry: () => void;
}) {

  const visibleProducts = useMemo(() => {
    const filtered = verifiedOnly ? products.filter((p) => p.saticiDogrulanmis) : products;
    return filtered.slice(0, 8);
  }, [products, verifiedOnly]);


  return (
    <div className="market-home min-h-screen bg-background pb-20 text-foreground lg:pb-0">
      <PublicHeader
        authUser={authUser}
        sellerProfile={sellerProfile}
        notificationUnreadCount={notificationUnreadCount}
        unreadMessageCount={unreadMessageCount}
        query={query}
        setQuery={onQueryChange}
        activeScreen="home"
        onNavigate={onNavigate}
        onLogout={onLogout}
        onOpenStorefront={onOpenStorefront}
      />

      <main id="main-content" tabIndex={-1}>
      <MarketplaceIntro query={query} onQueryChange={onQueryChange} onSearch={() => onNavigate("discover")} origins={origins} origin={origin} onOriginChange={onOriginChange} onOpenDemand={onOpenOpenMarketModal} />
      <MarketplaceCategories categories={categories} selectedId={selectedCategoryId} onSelect={onSelectCategory} />

      {/* Main Content Container */}
      <div className="site-container home-sections">
        {/* Quick Filter Chips & Product Grid */}
        <section>
          <div className="section-heading">
            <h2 className="section-title">{origin ? origin + " ürünleri" : "Pazar tezgâhı"}</h2>
            <Button type="button" variant="outline" onClick={() => onNavigate("discover")}>Tümünü gör <ArrowRight aria-hidden /></Button>
          </div>
          <div className="catalog-toolbar">
            <div className="filter-tabs scroll-shelf" aria-label="Öne çıkan ürün filtreleri">
              <button type="button" aria-pressed={!verifiedOnly && sort === "newest"} onClick={() => { onToggleVerifiedOnly(false); onSelectSort("newest"); }}>Yeni gelenler</button>
              <button type="button" aria-pressed={verifiedOnly} onClick={() => onToggleVerifiedOnly(!verifiedOnly)}><ShieldCheck size={14} aria-hidden /> Doğrulanmış üretici</button>
              <button type="button" aria-pressed={sort === "top_rated"} onClick={() => onSelectSort("top_rated")}>En beğenilenler</button>
            </div>
            <span className="catalog-count" aria-live="polite">{productsState === "loading" ? "Aranıyor…" : totalProducts + " ürün"}</span>
          </div>

          <div className="mt-5" aria-busy={productsState === "loading"}>
            {productsState === "loading" && products.length === 0 ? (
              <CatalogSkeleton />
            ) : productsState === "error" ? (
              <Card className="p-6 text-center">
                <p className="font-bold text-brand-brown">Ürünler şu an yüklenemedi.</p>
                <Button className="mt-3" size="sm" onClick={onRetry}>
                  Tekrar Dene
                </Button>
              </Card>
            ) : visibleProducts.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="font-bold text-brand-brown">Bu filtrede ürün bulunamadı.</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Filtreleri sıfırlayarak tüm yöresel ürünleri listeleyebilirsin.
                </p>
                <Button
                  className="mt-4"
                  size="sm"
                  onClick={onClearFilters}
                >
                  Filtreleri Sıfırla
                </Button>
              </Card>
            ) : (
              <div className="catalog-grid">
                {visibleProducts.map((product) => (
                  <CatalogCard
                    key={product.id}
                    product={product}
                    favorite={favoriteIds.has(product.id)}
                    favoritesEnabled={favoritesEnabled}
                    onOpen={() => onOpenProduct(product)}
                    onOpenStorefront={
                      product.saticiId
                        ? () => onOpenStorefront(product.saticiId!)
                        : undefined
                    }
                    onFavorite={() => onToggleFavorite(product.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Featured Sellers Trust Showcase */}
        {featuredSellers.length > 0 ? (
          <section id="featured-sellers-section" className="producers-section">
            <div className="section-heading"><div><p className="eyebrow">EMEĞİNİ VEREN İNSANLAR</p><h2 className="section-title">İşin kalbindeki üreticiler.</h2></div><p className="section-description max-w-sm">Ürünün geldiği yeri, arkasındaki emeği tanı.</p></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {featuredSellers.slice(0, 4).map((seller) => (
                <Card
                  key={seller.kullaniciId}
                  className="producer-card hover-lift group overflow-hidden rounded-2xl border-border bg-white shadow-none"
                >
                  <div className="relative h-40 bg-[#eef5ea]">
                    <Image
                      src={sellerCoverImage(seller)}
                      alt={seller.magazaAdi}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      {seller.dogrulanmisSatici ? (
                        <Badge variant="green" className="shadow-xs">
                          <CheckCircle2 className="mr-1 size-3" aria-hidden />
                          Doğrulanmış
                        </Badge>
                      ) : null}
                    </div>
                    <div className="absolute bottom-2.5 right-2.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-primary shadow-xs tabular-nums">
                      Güven {Math.round(seller.guvenSkoru ?? 0)}
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="truncate text-base font-bold text-brand-brown">
                      {seller.magazaAdi}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                      <MapPin className="size-3.5 text-primary" aria-hidden />
                      {[seller.sehir, seller.ilce].filter(Boolean).join(", ") || "Türkiye"}
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-3">
                      <span className="text-xs font-bold text-muted-foreground">
                        {seller.urunSayisi ?? 0} aktif ürün
                      </span>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="h-8 rounded-lg px-3 text-xs font-semibold"
                        onClick={() => onOpenStorefront(seller.kullaniciId)}
                      >
                        Vitrini Aç
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        ) : null}

        {/* Planned Shipments to City ("PLANLI SEVKİYATLAR") */}
        {planliGonderimler.length > 0 || cities.length > 0 ? (
          <section className={planliGonderimler.length === 1 ? "delivery-section is-single" : "delivery-section"}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="eyebrow">
                  <Truck className="size-3.5" aria-hidden />
                  Şehrime Gelen Ürünler
                </span>
                <h2 className="section-title mt-2">
                  Yörenden şehrine doğru.
                </h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  Yöreden doğrudan şehrine çıkacak taze sevkiyatları gör; son talep tarihinden önce üreticiye ulaş.
                </p>
              </div>
              {onDeliveryCityChange && cities.length > 0 ? (
                <select
                  value={selectedDeliveryCity}
                  onChange={(e) => onDeliveryCityChange(e.target.value)}
                  className="h-9 rounded-xl border border-border bg-white px-3 text-xs font-bold text-foreground shadow-xs"
                  aria-label="Hedef şehir filtresi"
                >
                  <option value="">Tüm Hedef Şehirler</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>

            {planliGonderimler.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {planliGonderimler.slice(0, 6).map((item) => (
                  <Card
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border-border/80 bg-white p-4 shadow-xs"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant="secondary">
                          <MapPin className="mr-1 size-3" aria-hidden />
                          {item.menseiSehir || "Yöre"} → {item.hedefSehir}
                        </Badge>
                        {item.sogukZincirVarMi ? (
                          <Badge variant="green">
                            <Snowflake className="mr-1 size-3" aria-hidden />
                            Soğuk Zincir
                          </Badge>
                        ) : null}
                      </div>
                      <h3 className="mt-2.5 text-sm font-bold text-brand-brown">
                        {item.baslik}
                      </h3>
                      {item.aciklama ? (
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {item.aciklama}
                        </p>
                      ) : null}
                      <p className="mt-2 text-xs font-semibold text-muted-foreground">
                        Üretici:{" "}
                        <button
                          type="button"
                          onClick={() => onOpenStorefront(item.saticiId)}
                          className="font-semibold text-primary hover:underline"
                        >
                          {item.saticiMagazaAdi || "Yöremio Üreticisi"}
                        </button>
                      </p>
                    </div>

                    <div className="mt-3 border-t border-border/70 pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 font-bold text-slate-700">
                          <CalendarClock className="size-3.5 text-primary" aria-hidden />
                          Sevk: {formatShortDate(item.gonderimTarihi)}
                        </span>
                        {item.tahminiUrunNotu ? (
                          <span className="truncate text-[11px] font-bold text-primary">
                            {item.tahminiUrunNotu}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-amber-700">
                          Son Talep: {formatShortDate(item.sonTalepTarihi)}
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          className="h-7 rounded-lg px-2.5 text-[11px] font-semibold"
                          onClick={() => onOpenStorefront(item.saticiId)}
                        >
                          Vitrini Gör
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-2xl border border-dashed border-border bg-white/80 p-4 text-center text-xs font-semibold text-muted-foreground">
                Seçili şehir için henüz planlı üretici sevkiyatı görünmüyor.{" "}
                {onOpenOpenMarketModal ? (
                  <button
                    type="button"
                    onClick={onOpenOpenMarketModal}
                    className="font-bold text-primary underline"
                  >
                    Benim İçin Bul ile talep açabilirsin.
                  </button>
                ) : null}
              </p>
            )}
          </section>
        ) : null}

        {/* Yöremio Ortak Alım Campaigns */}
        {ortakAlimlar.length > 0 ? (
          <section className={ortakAlimlar.length === 1 ? "community-section is-single" : "community-section"}>
            <div><p className="eyebrow mb-3">AYNI SOFRANIN ETRAFINDA</p>
            <PanelHeader
              title="Birlikte almanın güzelliği."
              action={hasRole(authUser, "ALICI") ? "Tüm Kampanyalar & Katılımım" : undefined}
              onAction={hasRole(authUser, "ALICI") ? () => onNavigate("buyer") : undefined}
            />
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Aynı üründe bir araya gelerek üreticiden toptan avantajlı birim fiyatla ortak alım oluşturun.
            </p>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ortakAlimlar.slice(0, 6).map((campaign) => {
                const status = ortakAlimStatusMeta(campaign.durum);
                const progress =
                  campaign.minimumKatilimci > 0
                    ? Math.min(100, Math.round((campaign.mevcutKatilimci / campaign.minimumKatilimci) * 100))
                    : 0;
                const routeText = [campaign.menseiSehir, campaign.hedefSehir].filter(Boolean).join(" → ");
                const canJoin = campaign.durum !== "IPTAL" && campaign.durum !== "TAMAMLANDI";
                return (
                  <Card
                    key={campaign.id}
                    className="flex flex-col justify-between rounded-2xl border-border bg-white p-5 shadow-none"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={status.variant}>{status.label}</Badge>
                        {routeText ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
                            <MapPin className="size-3 text-primary" aria-hidden />
                            {routeText}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-2.5 text-sm font-bold text-brand-brown">
                        {campaign.baslik}
                      </h3>
                      {campaign.urunAdi ? (
                        <p className="mt-0.5 text-xs font-semibold text-primary">
                          Ürün: {campaign.urunAdi}
                        </p>
                      ) : null}
                      {campaign.aciklama ? (
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {campaign.aciklama}
                        </p>
                      ) : null}

                      <div className="mt-3 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="inline-flex items-center gap-1 text-slate-700">
                            <Users className="size-3.5 text-primary" aria-hidden />
                            {campaign.mevcutKatilimci} / {campaign.minimumKatilimci} Katılımcı
                          </span>
                          <span className="tabular-nums text-primary">
                            {campaign.toplamTalepMiktari} {campaign.birim || "adet"}
                          </span>
                        </div>
                        <div role="progressbar" aria-label="Katılımcı hedefi" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-emerald-100">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-3">
                      <div>
                        <span className="text-sm font-bold text-primary tabular-nums">
                          {campaign.birimFiyat > 0
                            ? `${formatPrice(campaign.birimFiyat)} / ${campaign.birim || "adet"}`
                            : "Teklif Bekleniyor"}
                        </span>
                        <p className="text-[10px] font-semibold text-muted-foreground">
                          Son Katılım: {formatShortDate(campaign.sonKatilimTarihi)}
                        </p>
                      </div>
                      {onJoinOrtakAlim && canJoin ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="default"
                          className="h-8 rounded-lg px-3 text-xs font-semibold"
                          onClick={() => onJoinOrtakAlim(campaign)}
                        >
                          Katıl
                        </Button>
                      ) : null}
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        ) : null}

        <section className="workflow-section" aria-labelledby="workflow-title">
          <div className="section-heading"><div><p className="eyebrow">YÖREMİO NASIL ÇALIŞIR?</p><h2 className="section-title" id="workflow-title">İyi bir tanışmayla başlar.</h2></div><p className="section-description max-w-sm">Ürününü seç, ihtiyacını anlat. Gerisini üreticisiyle birlikte konuş.</p></div>
          <ol className="workflow-grid">{workflowSteps.map((item) => <li key={item.step}><span className="workflow-number">{item.step}</span><item.icon size={22} strokeWidth={1.5} aria-hidden /><h3>{item.title}</h3><p>{item.description}</p></li>)}</ol>
        </section>
        <section className="join-section" aria-label="Yöremio’ya katıl">
          <div className="join-buyer"><p className="eyebrow">SOFRANA GÜZEL BİR BAŞLANGIÇ</p><h2 className="section-title">Aradığın lezzete,<br />bir tanışma kadar yakınsın.</h2><p>İhtiyacını doğrudan üreticiye anlat. Miktarı, fiyatı ve teslimat detaylarını birlikte belirle.</p><Button type="button" variant="outline" onClick={() => onNavigate(authUser ? "discover" : "buyer-register")}>{authUser ? "Ürünleri keşfet" : "Aramıza katıl"}<ArrowRight aria-hidden /></Button></div>
          <div className="join-seller"><Store size={30} strokeWidth={1.4} aria-hidden /><p className="eyebrow">BU HİKÂYEDE SENİN DE YERİN VAR</p><h2 className="section-title">Emeğini daha çok<br />insanla buluştur.</h2><p>Ürünlerine bir vitrin aç. Hikâyeni paylaş, yeni alıcılarla doğrudan tanış.</p><Button type="button" onClick={() => onNavigate(hasRole(authUser, "SATICI") ? "seller" : "seller-register")}>{hasRole(authUser, "SATICI") ? "Mağazana git" : "Üretici olarak katıl"}<ArrowRight aria-hidden /></Button></div>
        </section>
      </div>

      <div className="mx-auto max-w-[1320px] px-5 sm:px-8"><PromiseBar /></div>
      </main>
      <SiteFooter onNavigate={onNavigate} authUser={authUser} />
      <MobileBottomNav
        activeScreen="home"
        authUser={authUser}
        unreadMessages={unreadMessageCount}
        onNavigate={onNavigate}
      />
    </div>
  );
}
