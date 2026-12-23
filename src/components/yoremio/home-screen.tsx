"use client";

import Image from "next/image";
import { useMemo } from "react";
import { MarketplaceIntro, MarketplaceCategories } from "@/components/yoremio/marketplace-intro";
import {
  ArrowRight,
  Award,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Compass,
  Film,
  Heart,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  Store,
  Truck,
  UserRound,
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
  productImage,
  productLocation,
  sellerCoverImage,
  sellerName,
  type AuthState,
  type LoadState,
  type Screen,
  type SortKey,
} from "@/components/yoremio/types";
import type {
  CategoryDto,
  FeaturedSellerDto,
  OrtakAlimDto,
  PlanliGonderimDto,
  ProductDto,
  SellerProfileDto,
} from "@/lib/api";
import { cn, formatPrice, formatShortDate } from "@/lib/utils";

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
      <MarketplaceIntro query={query} onQueryChange={onQueryChange} onSearch={() => onNavigate("discover")} onNavigate={onNavigate} onOpenDemand={onOpenOpenMarketModal} />
      <MarketplaceCategories categories={categories} selectedId={selectedCategoryId} onSelect={onSelectCategory} />

      {/* Main Content Container */}
      <div className="mx-auto max-w-[1320px] space-y-16 px-5 py-10 sm:px-8 sm:py-14">
        {/* Quick Filter Chips & Product Grid */}
        <section>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="section-title">
                Yörenin en güzel halleri.
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Mevsiminden, yöresinden, doğrudan üreticisinden.
              </p>
            </div>
            <div className="scroll-shelf flex items-center gap-2 overflow-x-auto pb-1.5">
              <button
                type="button"
                onClick={() => {
                  onToggleVerifiedOnly(false);
                  onSelectSort("newest");
                }}
                className={cn(
                  "shrink-0 snap-start rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-[transform,border-color,background-color,color] duration-150 active:scale-95",
                  !verifiedOnly && sort === "newest"
                    ? "border-primary bg-primary text-white shadow-xs"
                    : "border-border bg-white text-muted-foreground hover:border-primary/40",
                )}
              >
                Yeni gelenler
              </button>
              <button
                type="button"
                onClick={() => onToggleVerifiedOnly(!verifiedOnly)}
                className={cn(
                  "inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-[transform,border-color,background-color,color] duration-150 active:scale-95",
                  verifiedOnly
                    ? "border-primary bg-primary text-white shadow-xs"
                    : "border-border bg-white text-muted-foreground hover:border-primary/40",
                )}
              >
                <ShieldCheck className="size-3.5" aria-hidden />
                Doğrulanmış Üretici
              </button>
              <button
                type="button"
                onClick={() => onSelectSort("top_rated")}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  sort === "top_rated"
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-white text-muted-foreground hover:border-primary/40",
                )}
              >
                En Yüksek Puan
              </button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="shrink-0 font-bold text-primary"
                onClick={() => onNavigate("discover")}
              >
                Tümünü Gör
                <ArrowRight className="size-4" aria-hidden />
              </Button>
            </div>
          </div>

          <div className="mt-5">
            {productsState === "loading" && products.length === 0 ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-72 animate-pulse rounded-2xl border border-border bg-white/80"
                  />
                ))}
              </div>
            ) : productsState === "error" && products.length === 0 ? (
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
                  onClick={() => {
                    onSelectCategory(null);
                    onToggleVerifiedOnly(false);
                    onQueryChange("");
                  }}
                >
                  Filtreleri Sıfırla
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4 sm:gap-x-6">
                {visibleProducts.map((product) => (
                  <HomeProductCard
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
          <section id="featured-sellers-section">
            <PanelHeader
              title="İşin kalbindeki üreticiler"
              action="Tüm Mağazaları Keşfet"
              onAction={() => onNavigate("discover")}
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {featuredSellers.map((seller) => (
                <Card
                  key={seller.kullaniciId}
                  className="hover-lift group overflow-hidden rounded-2xl border-border/90 bg-white"
                >
                  <div className="relative h-28 bg-[#eef5ea]">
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

        {/* Planned Shipments to City ("Şehrime Gelen Ürünler") */}
        {planliGonderimler.length > 0 || cities.length > 0 ? (
          <section className="rounded-3xl border border-sky-200/80 bg-[linear-gradient(135deg,#f4faff_0%,#ffffff_60%,#f5faf5_100%)] p-5 shadow-xs sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900">
                  <Truck className="size-3.5" aria-hidden />
                  Şehrime Gelen Ürünler
                </span>
                <h2 className="mt-2 font-serif text-xl font-bold text-[#14271c] sm:text-2xl">
                  Planlı Üretici Sevkiyatları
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
          <section>
            <PanelHeader
              title="Yöremio Ortak Alım Kampanyaları"
              action={hasRole(authUser, "ALICI") ? "Tüm Kampanyalar & Katılımım" : undefined}
              onAction={hasRole(authUser, "ALICI") ? () => onNavigate("buyer") : undefined}
            />
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Aynı üründe bir araya gelerek üreticiden toptan avantajlı birim fiyatla ortak alım oluşturun.
            </p>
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
                    className="flex flex-col justify-between rounded-2xl border-emerald-200/80 bg-white p-4 shadow-xs"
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
                        <div className="h-2 overflow-hidden rounded-full bg-emerald-100">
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

        {/* How It Works Presentation Strip */}
        <section className="workflow-section rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-primary">
                <Award className="size-3.5" aria-hidden />
                Yöremio Nasıl Çalışır?
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#14271c] sm:text-3xl">
                İyi bir tanışmayla başlar.
              </h2>
            </div>
            <Button
              type="button"
              variant="outline"
              className="self-start rounded-xl bg-white font-bold"
              onClick={() => onNavigate("discover")}
            >
              Hemen Talep Oluştur
              <ArrowRight className="size-4" aria-hidden />
            </Button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
            {workflowSteps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-border/80 bg-white/95 p-4 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "grid size-10 place-items-center rounded-xl border",
                        item.tone,
                      )}
                    >
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="font-serif text-2xl font-bold text-muted-foreground/30 tabular-nums">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-brand-brown">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Dual Role Presentation Showcase */}
        <section className="grid gap-4 lg:grid-cols-2">
          <Card className="relative overflow-hidden rounded-3xl border-emerald-200/80 bg-white p-5 shadow-xs sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-primary">
                <UserRound className="size-3.5" aria-hidden />
                Alıcılar İçin Şeffaf Deneyim
              </span>
              <span className="text-xs font-semibold text-muted-foreground">Doğrudan Erişim</span>
            </div>
            <h3 className="mt-3 font-serif text-xl font-bold text-[#14271c] sm:text-2xl">
              Aradığın Ürünü Özelleştirerek Talep Et
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              İstediğin miktarı ve ambalaj/teslim notunu doğrudan üreticiye ilet; gelen fiyat tekliflerini tek panelden kabul veya reddet.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                className="rounded-xl font-semibold"
                onClick={() => onNavigate("discover")}
              >
                Ürünlere Göz At
              </Button>
              {!authUser ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="rounded-xl font-bold"
                  onClick={() => onNavigate("buyer-register")}
                >
                  Alıcı Hesabı Aç
                </Button>
              ) : null}
            </div>
          </Card>

          <Card className="relative overflow-hidden rounded-3xl border-amber-200/80 bg-[linear-gradient(135deg,#fffef9_0%,#f7fbf6_100%)] p-5 shadow-xs sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                <Store className="size-3.5" aria-hidden />
                Yerel Üreticiler İçin Vitrin
              </span>
              <span className="text-xs font-semibold text-muted-foreground">Güven Puanlı Mağaza</span>
            </div>
            <h3 className="mt-3 font-serif text-xl font-bold text-[#14271c] sm:text-2xl">
              Fotoğraf, Video ve Tekliflerle Satışını Yönet
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Üretim hikayeni paylaş, gelen taleplere anlık birim fiyat teklifi gönder, doğrulanmış satıcı rozeti ve yüksek güven puanı ile öne çık.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {hasRole(authUser, "SATICI") ? (
                <Button
                  type="button"
                  size="sm"
                  className="rounded-xl font-semibold"
                  onClick={() => onNavigate("seller")}
                >
                  Satıcı Paneline Git
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="rounded-xl font-semibold"
                  onClick={() => onNavigate("seller-register")}
                >
                  Mağazanı Hemen Aç
                </Button>
              )}
            </div>
          </Card>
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

function HomeProductCard({
  product,
  favorite,
  favoritesEnabled,
  onOpen,
  onOpenStorefront,
  onFavorite,
}: {
  product: ProductDto;
  favorite: boolean;
  favoritesEnabled: boolean;
  onOpen: () => void;
  onOpenStorefront?: () => void;
  onFavorite: () => void;
}) {
  return (
    <Card className="home-product-card hover-lift group flex h-full flex-col overflow-hidden rounded-2xl border-0 bg-white shadow-none">
      <div className="relative aspect-[1.13] overflow-hidden rounded-2xl bg-[#f2f5f0]">
        <button type="button" onClick={onOpen} className="block size-full text-left active:opacity-90">
          <Image
            src={productImage(product)}
            alt={product.adi}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        </button>

        <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1">
          {product.saticiDogrulanmis ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-primary shadow-xs">
              <ShieldCheck className="size-3" aria-hidden />
              Doğrulanmış
            </span>
          ) : null}
          {product.yeniHasatMi ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
              Yeni Hasat
            </span>
          ) : null}
          {(product.videolar?.length ?? 0) > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
              <Film className="size-3" aria-hidden />
              Video
            </span>
          ) : null}
          {product.stokMiktari > 0 && product.stokMiktari <= 5 ? (
            <span className="inline-flex items-center rounded-full bg-amber-500/95 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
              Son {product.stokMiktari}
            </span>
          ) : null}
        </div>

        {favoritesEnabled ? (
          <button
            type="button"
            onClick={onFavorite}
            aria-label={favorite ? "Favorilerden çıkar" : "Favorilere ekle"}
            className={cn(
              "absolute right-2 top-2 grid size-8 place-items-center rounded-full border border-white/70 bg-white/90 shadow-xs backdrop-blur-xs transition-[transform,color] duration-150 hover:scale-105 active:scale-90",
              favorite ? "text-red-500" : "text-muted-foreground hover:text-red-500",
            )}
          >
            <Heart className={cn("size-4", favorite && "fill-current")} aria-hidden />
          </button>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <button type="button" onClick={onOpen} className="text-left">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-ink group-hover:text-primary">
            {product.adi}
          </h3>
        </button>

        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
          {onOpenStorefront ? (
            <button
              type="button"
              onClick={onOpenStorefront}
              className="truncate text-left font-bold text-primary hover:underline"
            >
              {sellerName(product)}
            </button>
          ) : (
            <span className="truncate">{sellerName(product)}</span>
          )}
        </div>
        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
          {productLocation(product)}
        </p>

        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-base font-bold text-primary tabular-nums sm:text-lg">
              {formatPrice(product.fiyat)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 tabular-nums">
              <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden />
              {(product.ortalamaPuan ?? 0).toFixed(1)}
            </span>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onOpen}
            className="mt-2.5 h-8 w-full rounded-xl text-xs font-semibold"
          >
            Ürünü keşfet
          </Button>
        </div>
      </div>
    </Card>
  );
}
