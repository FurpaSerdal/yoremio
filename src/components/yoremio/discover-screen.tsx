"use client";

import { categoryArt, CategoryIllustration } from "./marketplace-intro";
import { CatalogCard, CatalogSkeleton } from "./catalog-card";
import { useId, useState } from "react";
import {
  LayoutGrid,
  Leaf,
  List,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Truck,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  EmptyState,
  Field,
  LocationFields,
  MobileBottomNav,
  PaginationBar,
  PublicHeader,
  SiteFooter,
} from "@/components/yoremio/ui-kit";
import {
  ortakAlimStatusMeta,
  productLocation,
  sellerName,
  sortLabels,
  type AuthState,
  type LoadState,
  type ProductListMode,
  type Screen,
  type SortKey,
} from "@/components/yoremio/types";
import type {
  OriginDto,
  BootstrapLocationDto,
  CategoryDto,
  OrtakAlimDto,
  Paginated,
  ProductDto,
  SellerProfileDto,
  SmartAlternativesDto,
} from "@/lib/api";
import { useDialog } from "@/lib/use-dialog";
import { cn, formatPrice, formatShortDate } from "@/lib/utils";

export function DiscoveryScreen({
  authUser,
  sellerProfile,
  notificationUnreadCount,
  unreadMessageCount,
  categories,
  locations = [],
  origins = [],
  cities = [],
  productsPage,
  productsState,
  favoriteIds,
  query,
  categoryId,
  city,
  district,
  teslimatSehir = "",
  uretimSehir = "",
  minPrice,
  maxPrice,
  onlyInStock,
  verifiedOnly,
  sadeceYeniHasat = false,
  sadeceEldenTeslim = false,
  sadeceKargolu = false,
  minRating,
  sort,
  sortOptions,
  smartAlternatives = null,
  favoritesEnabled = true,
  onQueryChange,
  onCategoryChange,
  onCityChange,
  onDistrictChange,
  onTeslimatSehirChange,
  onUretimSehirChange,
  onMinPriceChange,
  onMaxPriceChange,
  onOnlyInStockChange,
  onVerifiedOnlyChange,
  onSadeceYeniHasatChange,
  onSadeceEldenTeslimChange,
  onSadeceKargoluChange,
  onMinRatingChange,
  onSortChange,
  onPageChange,
  onSelectProduct,
  onOpenStorefront,
  onOpenOpenMarketModal,
  onJoinOrtakAlim,
  onToggleFavorite,
  onClearFilters,
  onRetry,
  onNavigate,
  onLogout,
}: {
  authUser: AuthState | null;
  sellerProfile?: SellerProfileDto | null;
  notificationUnreadCount: number;
  unreadMessageCount?: number;
  categories: CategoryDto[];
  locations?: BootstrapLocationDto[];
  origins?: OriginDto[];
  cities?: string[];
  productsPage: Paginated<ProductDto>;
  productsState: LoadState;
  favoriteIds: Set<number>;
  query: string;
  categoryId: number | null;
  city: string;
  district: string;
  teslimatSehir?: string;
  uretimSehir?: string;
  minPrice: string;
  maxPrice: string;
  onlyInStock: boolean;
  verifiedOnly: boolean;
  sadeceYeniHasat?: boolean;
  sadeceEldenTeslim?: boolean;
  sadeceKargolu?: boolean;
  minRating: number | null;
  sort: SortKey;
  sortOptions: string[];
  smartAlternatives?: SmartAlternativesDto | null;
  favoritesEnabled?: boolean;
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: number | null) => void;
  onCityChange: (value: string) => void;
  onDistrictChange: (value: string) => void;
  onTeslimatSehirChange?: (value: string) => void;
  onUretimSehirChange?: (value: string) => void;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  onOnlyInStockChange: (value: boolean) => void;
  onVerifiedOnlyChange: (value: boolean) => void;
  onSadeceYeniHasatChange?: (value: boolean) => void;
  onSadeceEldenTeslimChange?: (value: boolean) => void;
  onSadeceKargoluChange?: (value: boolean) => void;
  onMinRatingChange: (value: number | null) => void;
  onSortChange: (value: SortKey) => void;
  onPageChange: (page: number) => void;
  onSelectProduct: (product: ProductDto) => void;
  onOpenStorefront: (saticiId: string) => void;
  onOpenOpenMarketModal?: () => void;
  onJoinOrtakAlim?: (campaign: OrtakAlimDto) => void;
  onToggleFavorite: (productId: number) => void;
  onClearFilters: () => void;
  onRetry: () => void;
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}) {
  const [viewMode, setViewMode] = useState<ProductListMode>("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filtersDialogRef = useDialog(mobileFiltersOpen, () => setMobileFiltersOpen(false));

  const activeFilterCount = [
    Boolean(query.trim()),
    categoryId !== null,
    Boolean(city.trim()),
    Boolean(district.trim()),
    Boolean(teslimatSehir.trim()),
    Boolean(uretimSehir.trim()),
    Boolean(minPrice.trim()),
    Boolean(maxPrice.trim()),
    onlyInStock,
    verifiedOnly,
    sadeceYeniHasat,
    sadeceEldenTeslim,
    sadeceKargolu,
    minRating !== null,
  ].filter(Boolean).length;

  const activeCategoryName =
    categoryArt(categories.find((c) => c.id === categoryId) ?? null).name;

  const activeChips: { key: string; label: string; onClear: () => void }[] = [
    ...(query.trim()
      ? [{ key: "q", label: `Arama: "${query.trim()}"`, onClear: () => onQueryChange("") }]
      : []),
    ...(categoryId !== null
      ? [{ key: "cat", label: `Kategori: ${activeCategoryName}`, onClear: () => onCategoryChange(null) }]
      : []),
    ...(city.trim()
      ? [{ key: "city", label: `Şehir: ${city.trim()}`, onClear: () => onCityChange("") }]
      : []),
    ...(district.trim()
      ? [{ key: "dist", label: `İlçe: ${district.trim()}`, onClear: () => onDistrictChange("") }]
      : []),
    ...(teslimatSehir.trim() && onTeslimatSehirChange
      ? [{ key: "delcity", label: `Teslimat: ${teslimatSehir.trim()}`, onClear: () => onTeslimatSehirChange("") }]
      : []),
    ...(uretimSehir.trim() && onUretimSehirChange
      ? [{ key: "origcity", label: `Üretim: ${uretimSehir.trim()}`, onClear: () => onUretimSehirChange("") }]
      : []),
    ...(minPrice.trim() || maxPrice.trim()
      ? [
          {
            key: "price",
            label: `Fiyat: ${minPrice || "0"} - ${maxPrice || "∞"} ₺`,
            onClear: () => {
              onMinPriceChange("");
              onMaxPriceChange("");
            },
          },
        ]
      : []),
    ...(minRating !== null
      ? [{ key: "rate", label: `Min ${minRating}★`, onClear: () => onMinRatingChange(null) }]
      : []),
    ...(onlyInStock
      ? [{ key: "stock", label: "Sadece Stokta", onClear: () => onOnlyInStockChange(false) }]
      : []),
    ...(verifiedOnly
      ? [{ key: "verified", label: "Doğrulanmış Üretici", onClear: () => onVerifiedOnlyChange(false) }]
      : []),
    ...(sadeceYeniHasat && onSadeceYeniHasatChange
      ? [{ key: "newharvest", label: "Yeni Hasat", onClear: () => onSadeceYeniHasatChange(false) }]
      : []),
    ...(sadeceEldenTeslim && onSadeceEldenTeslimChange
      ? [{ key: "hand", label: "Elden Teslim", onClear: () => onSadeceEldenTeslimChange(false) }]
      : []),
    ...(sadeceKargolu && onSadeceKargoluChange
      ? [{ key: "cargo", label: "Kargo Gönderim", onClear: () => onSadeceKargoluChange(false) }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-background pb-20 lg:pb-0">
      <PublicHeader
        authUser={authUser}
        sellerProfile={sellerProfile}
        notificationUnreadCount={notificationUnreadCount}
        unreadMessageCount={unreadMessageCount}
        query={query}
        setQuery={onQueryChange}
        activeScreen="discover"
        onNavigate={onNavigate}
        onLogout={onLogout}
        onOpenStorefront={onOpenStorefront}
      />

      <main id="main-content" tabIndex={-1} className="site-container discover-content">
        {/* Editorial Discovery Header & Controls */}
        <section className="discover-heading">
          <div className="discover-banner flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 space-y-1.5">
              <p className="eyebrow">
                <MapPin size={15} aria-hidden /> {uretimSehir.trim() || "Tüm yöreler"}
              </p>
              <h1 className="section-title break-words">
                {query.trim() ? "“" + query.trim() + "”" : activeCategoryName}
              </h1>
              <p aria-live="polite" className="text-sm text-muted-foreground">
                {productsState === "loading" ? "Ürünler aranıyor…" : productsState === "error" ?
                  "Sonuçlar yüklenemedi" : productsPage.totalCount + " ürün bulundu"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onOpenOpenMarketModal ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-9 gap-1.5 rounded-xl border-emerald-300/80 bg-white/95 text-xs font-semibold text-primary shadow-2xs hover:bg-emerald-50"
                  onClick={onOpenOpenMarketModal}
                >
                  <Sparkles className="size-3.5" aria-hidden />
                  Teklif iste
                </Button>
              ) : null}

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 gap-1.5 rounded-xl bg-white lg:hidden"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <SlidersHorizontal className="size-4" aria-hidden />
                Filtrele
                {activeFilterCount > 0 ? (
                  <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                ) : null}
              </Button>

              <select
                aria-label="Sıralama"
                value={sort}
                onChange={(event) => onSortChange(event.target.value)}
                className="h-9 rounded-xl border border-border bg-white px-3 text-xs font-bold text-foreground shadow-2xs outline-none transition-[border-color,box-shadow] hover:border-primary/45 focus:border-primary focus:ring-2 focus:ring-primary/15 sm:text-sm"
              >
                {sortOptions.map((key) => (
                  <option key={key} value={key}>
                    {sortLabels[key] ?? key}
                  </option>
                ))}
              </select>

              <div className="hidden items-center rounded-xl border border-border bg-white/90 p-1 shadow-2xs sm:flex">
                <button
                  type="button"
                  aria-label="Izgara görünümü"
                  aria-pressed={viewMode === "grid"}
                  onClick={() => setViewMode("grid")}
                  className={cn(
                    "rounded-lg p-1.5 transition-[transform,background-color,color] duration-150 active:scale-95",
                    viewMode === "grid"
                      ? "bg-secondary text-primary shadow-2xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <LayoutGrid className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Liste görünümü"
                  aria-pressed={viewMode === "list"}
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "rounded-lg p-1.5 transition-[transform,background-color,color] duration-150 active:scale-95",
                    viewMode === "list"
                      ? "bg-secondary text-primary shadow-2xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <List className="size-4" aria-hidden />
                </button>
              </div>
            </div>
          </div>

          {/* 1-Click Horizontal Category Ribbon */}
          {categories.length > 0 ? (
            <div className="discovery-categories scroll-shelf">
              <button
                type="button"
                onClick={() => onCategoryChange(null)}
                aria-pressed={categoryId === null}
                className={cn(
                  "inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-[transform,background-color,border-color,color,box-shadow] duration-150 active:scale-95",
                  categoryId === null
                    ? "border-primary bg-primary text-white shadow-xs"
                    : "border-border/90 bg-white text-foreground hover:border-primary/45 hover:text-primary",
                )}
              >
                <CategoryIllustration index={0} /><span>Tümü</span>
              </button>
              {categories.map((cat) => {
                const isSelectedCat = categoryId === cat.id;
                const art = categoryArt(cat);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onCategoryChange(isSelectedCat ? null : cat.id)}
                    aria-pressed={isSelectedCat}
                    className={cn(
                      "inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-[transform,background-color,border-color,color,box-shadow] duration-150 active:scale-95",
                      isSelectedCat
                        ? "border-primary bg-primary text-white shadow-xs"
                        : "border-border/90 bg-white text-foreground hover:border-primary/45 hover:text-primary",
                    )}
                  >
                    <CategoryIllustration index={art.index} />
                    <span>{art.name}</span>
                    {typeof cat.urunSayisi === "number" ? (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                          isSelectedCat
                            ? "bg-white text-primary"
                            : "bg-secondary text-primary",
                        )}
                      >
                        {cat.urunSayisi}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Quick Attribute Pills */}
          <div className="quick-choices scroll-shelf mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {onSadeceYeniHasatChange ? (
              <button
                type="button"
                onClick={() => onSadeceYeniHasatChange(!sadeceYeniHasat)}
                className={cn(
                  "inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-[transform,background-color,border-color,color] duration-150 active:scale-95",
                  sadeceYeniHasat
                    ? "border-emerald-600 bg-emerald-600 text-white shadow-2xs"
                    : "border-border/80 bg-white/90 text-muted-foreground hover:border-emerald-300 hover:text-emerald-800",
                )}
              >
                <Leaf className="size-3" aria-hidden />
                Yeni Hasat
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => onVerifiedOnlyChange(!verifiedOnly)}
              className={cn(
                "inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-[transform,background-color,border-color,color] duration-150 active:scale-95",
                verifiedOnly
                  ? "border-primary bg-primary text-white shadow-2xs"
                  : "border-border/80 bg-white/90 text-muted-foreground hover:border-primary/45 hover:text-primary",
              )}
            >
              <ShieldCheck className="size-3" aria-hidden />
              Doğrulanmış Üretici
            </button>
            {onSadeceEldenTeslimChange ? (
              <button
                type="button"
                onClick={() => onSadeceEldenTeslimChange(!sadeceEldenTeslim)}
                className={cn(
                  "inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-[transform,background-color,border-color,color] duration-150 active:scale-95",
                  sadeceEldenTeslim
                    ? "border-primary bg-secondary text-primary"
                    : "border-border/80 bg-white/90 text-muted-foreground hover:border-primary/45 hover:text-primary",
                )}
              >
                <MapPin className="size-3" aria-hidden />
                Elden Teslim
              </button>
            ) : null}
            {onSadeceKargoluChange ? (
              <button
                type="button"
                onClick={() => onSadeceKargoluChange(!sadeceKargolu)}
                className={cn(
                  "inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-[transform,background-color,border-color,color] duration-150 active:scale-95",
                  sadeceKargolu
                    ? "border-sky-600 bg-sky-50 text-sky-900"
                    : "border-border/80 bg-white/90 text-muted-foreground hover:border-sky-300 hover:text-sky-800",
                )}
              >
                <Truck className="size-3" aria-hidden />
                Kargolu
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => onOnlyInStockChange(!onlyInStock)}
              className={cn(
                "inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-[transform,background-color,border-color,color] duration-150 active:scale-95",
                onlyInStock
                  ? "border-primary bg-secondary text-primary"
                  : "border-border/80 bg-white/90 text-muted-foreground hover:border-primary/45 hover:text-primary",
              )}
            >
              Stokta Olanlar
            </button>
          </div>
        </section>

        {/* Active Filter Chips Bar */}
        {activeChips.length > 0 ? (
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-border/80 bg-white px-3.5 py-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Aktif Filtreler:
            </span>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onClear}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-primary transition hover:bg-emerald-100"
              >
                <span>{chip.label}</span>
                <X className="size-3" aria-hidden />
              </button>
            ))}
            <button
              type="button"
              onClick={onClearFilters}
              className="ml-auto text-xs font-semibold text-red-600 hover:underline"
            >
              Tümünü Temizle
            </button>
          </div>
        ) : null}

        {/* Clean 2-column layout (Zero nested page scrollbars) */}
        <div className="discovery-layout">
          <aside className="discovery-sidebar hidden lg:block">
            <DiscoveryFilters
              origins={origins}
              locations={locations}
              cities={cities}
              query={query}
              city={city}
              district={district}
              teslimatSehir={teslimatSehir}
              uretimSehir={uretimSehir}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onlyInStock={onlyInStock}
              verifiedOnly={verifiedOnly}
              sadeceYeniHasat={sadeceYeniHasat}
              sadeceEldenTeslim={sadeceEldenTeslim}
              sadeceKargolu={sadeceKargolu}
              minRating={minRating}
              onQueryChange={onQueryChange}
              onCityChange={onCityChange}
              onDistrictChange={onDistrictChange}
              onTeslimatSehirChange={onTeslimatSehirChange}
              onUretimSehirChange={onUretimSehirChange}
              onMinPriceChange={onMinPriceChange}
              onMaxPriceChange={onMaxPriceChange}
              onOnlyInStockChange={onOnlyInStockChange}
              onVerifiedOnlyChange={onVerifiedOnlyChange}
              onSadeceYeniHasatChange={onSadeceYeniHasatChange}
              onSadeceEldenTeslimChange={onSadeceEldenTeslimChange}
              onSadeceKargoluChange={onSadeceKargoluChange}
              onMinRatingChange={onMinRatingChange}
              onClear={onClearFilters}
            />
          </aside>

          {/* Product Results */}
          <section className="min-w-0">
            {productsState === "loading" && productsPage.items.length === 0 ? (
              <CatalogSkeleton count={6} />
            ) : productsState === "error" && productsPage.items.length === 0 ? (
              <EmptyState
                icon={Search}
                title="Ürünler yüklenemedi"
                description="Bağlantı geçici olarak yanıt vermedi. Lütfen tekrar dene."
                action={<Button onClick={onRetry}>Yeniden Dene</Button>}
              />
            ) : productsPage.items.length === 0 ? (
              <div className="space-y-4">
                <EmptyState
                  icon={Search}
                  title="Eşleşen ürün bulunamadı"
                  description="Arama kelimesini esnetebilir veya üreticilere açık 'Benim İçin Bul' talebi gönderebilirsin."
                  action={
                    <div className="flex flex-wrap justify-center gap-2">
                      <Button variant="outline" onClick={onClearFilters}>
                        Filtreleri Temizle
                      </Button>
                      {onOpenOpenMarketModal ? (
                        <Button onClick={onOpenOpenMarketModal}>
                          <Sparkles className="size-4" aria-hidden />
                          Benim İçin Bul (Açık Talep Aç)
                        </Button>
                      ) : null}
                    </div>
                  }
                />
                {smartAlternatives ? (
                  <SmartAlternativesSection
                    alternatives={smartAlternatives}
                    onSelectProduct={onSelectProduct}
                    onOpenStorefront={onOpenStorefront}
                    onOpenOpenMarketModal={onOpenOpenMarketModal}
                    onJoinOrtakAlim={onJoinOrtakAlim}
                  />
                ) : null}
              </div>
            ) : (
              <>
                <div
                  className={cn(
                    viewMode === "grid"
                      ? "catalog-grid catalog-grid-discovery"
                      : "space-y-3",
                  )}
                >
                  {productsPage.items.map((product) => {
                    const fav = favoriteIds.has(product.id);
                    return (
                      <CatalogCard
                        key={product.id}
                        product={product}
                        horizontal={viewMode === "list"}
                        favorite={fav}
                        favoritesEnabled={favoritesEnabled}
                        onOpen={() => onSelectProduct(product)}
                        onFavorite={() => onToggleFavorite(product.id)}
                        onOpenStorefront={product.saticiId ? () => onOpenStorefront(product.saticiId!) : undefined}
                      />
                    );
                  })}
                </div>

                <PaginationBar
                  page={productsPage.page}
                  totalPages={productsPage.totalPages}
                  onPageChange={(nextPage) => {
                    onPageChange(nextPage);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />

                {smartAlternatives ? (
                  <div className="mt-6">
                    <SmartAlternativesSection
                      alternatives={smartAlternatives}
                      onSelectProduct={onSelectProduct}
                      onOpenStorefront={onOpenStorefront}
                      onOpenOpenMarketModal={onOpenOpenMarketModal}
                      onJoinOrtakAlim={onJoinOrtakAlim}
                    />
                  </div>
                ) : null}
              </>
            )}
          </section>
        </div>
      </main>

      {/* Mobile Slide-Over Filters Drawer */}
      {mobileFiltersOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs lg:hidden"
          ref={filtersDialogRef}
          tabIndex={-1}
          aria-label="Ürün filtreleri"
          role="dialog"
          aria-modal="true"
          onClick={(event) => {
            if (event.target === event.currentTarget) setMobileFiltersOpen(false);
          }}
        >
          <div className="animate-soft-reveal flex h-full w-full max-w-sm flex-col bg-[#f6f8f5] shadow-2xl">
            <div className="flex items-center justify-between border-b border-border bg-white px-4 py-3.5">
              <h2 className="text-base font-bold text-brand-brown">Filtreler</h2>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Kapat"
              >
                <X className="size-5" />
              </Button>
            </div>
            <div className="thin-scrollbar overscroll-contain flex-1 overflow-y-auto p-4">
              <DiscoveryFilters
                origins={origins}
                locations={locations}
                cities={cities}
                query={query}
                city={city}
                district={district}
                teslimatSehir={teslimatSehir}
                uretimSehir={uretimSehir}
                minPrice={minPrice}
                maxPrice={maxPrice}
                onlyInStock={onlyInStock}
                verifiedOnly={verifiedOnly}
                sadeceYeniHasat={sadeceYeniHasat}
                sadeceEldenTeslim={sadeceEldenTeslim}
                sadeceKargolu={sadeceKargolu}
                minRating={minRating}
                onQueryChange={onQueryChange}
                onCityChange={onCityChange}
                onDistrictChange={onDistrictChange}
                onTeslimatSehirChange={onTeslimatSehirChange}
                onUretimSehirChange={onUretimSehirChange}
                onMinPriceChange={onMinPriceChange}
                onMaxPriceChange={onMaxPriceChange}
                onOnlyInStockChange={onOnlyInStockChange}
                onVerifiedOnlyChange={onVerifiedOnlyChange}
                onSadeceYeniHasatChange={onSadeceYeniHasatChange}
                onSadeceEldenTeslimChange={onSadeceEldenTeslimChange}
                onSadeceKargoluChange={onSadeceKargoluChange}
                onMinRatingChange={onMinRatingChange}
                onClear={onClearFilters}
              />
            </div>
            <div className="border-t border-border bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <Button
                type="button"
                className="w-full"
                onClick={() => setMobileFiltersOpen(false)}
              >
                Sonuçları Göster ({productsPage.totalCount})
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <SiteFooter onNavigate={onNavigate} authUser={authUser} />
      <MobileBottomNav
        activeScreen="discover"
        authUser={authUser}
        unreadMessages={unreadMessageCount}
        onNavigate={onNavigate}
      />
    </div>
  );
}

function DiscoveryFilters({
  locations = [],
  origins = [],
  cities = [],
  query,
  city,
  district,
  teslimatSehir = "",
  uretimSehir = "",
  minPrice,
  maxPrice,
  onlyInStock,
  verifiedOnly,
  sadeceYeniHasat = false,
  sadeceEldenTeslim = false,
  sadeceKargolu = false,
  minRating,
  onQueryChange,
  onCityChange,
  onDistrictChange,
  onTeslimatSehirChange,
  onUretimSehirChange,
  onMinPriceChange,
  onMaxPriceChange,
  onOnlyInStockChange,
  onVerifiedOnlyChange,
  onSadeceYeniHasatChange,
  onSadeceEldenTeslimChange,
  onSadeceKargoluChange,
  onMinRatingChange,
  onClear,
}: {
  locations?: BootstrapLocationDto[];
  origins?: OriginDto[];
  cities?: string[];
  query: string;
  city: string;
  district: string;
  teslimatSehir?: string;
  uretimSehir?: string;
  minPrice: string;
  maxPrice: string;
  onlyInStock: boolean;
  verifiedOnly: boolean;
  sadeceYeniHasat?: boolean;
  sadeceEldenTeslim?: boolean;
  sadeceKargolu?: boolean;
  minRating: number | null;
  onQueryChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onDistrictChange: (value: string) => void;
  onTeslimatSehirChange?: (value: string) => void;
  onUretimSehirChange?: (value: string) => void;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  onOnlyInStockChange: (value: boolean) => void;
  onVerifiedOnlyChange: (value: boolean) => void;
  onSadeceYeniHasatChange?: (value: boolean) => void;
  onSadeceEldenTeslimChange?: (value: boolean) => void;
  onSadeceKargoluChange?: (value: boolean) => void;
  onMinRatingChange: (value: number | null) => void;
  onClear: () => void;
}) {
  const filterId = useId();
  return (
    <Card className="catalog-filters space-y-4 rounded-2xl border-border/90 bg-white p-4 shadow-none">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-brown">
          <SlidersHorizontal className="size-4 text-primary" aria-hidden />
          Detaylı filtreler
        </span>
        <button
          type="button"
          onClick={onClear}
          className="rounded-lg px-2 py-0.5 text-xs font-bold text-primary transition hover:bg-secondary hover:underline"
        >
          Sıfırla
        </button>
      </div>

      <Field label="Ürün veya açıklama" htmlFor={filterId + "-filter-q"}>
        <Input
          id={filterId + "-filter-q"}
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Ör: yayla balı, nohut..."
        />
      </Field>

      <h3 className="filter-group">Konum ve teslimat</h3>
      <LocationFields
        compact
        stacked
        city={city}
        district={district}
        onCityChange={onCityChange}
        onDistrictChange={onDistrictChange}
        locations={locations}
        cities={cities}
        cityPlaceholder="İl seç veya yaz"
        districtPlaceholder="İlçe seç veya yaz"
        cityId={filterId + "-filter-city"}
        districtId={filterId + "-filter-district"}
      />

      {onTeslimatSehirChange || onUretimSehirChange ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {onTeslimatSehirChange ? (
            <Field label="Teslimat şehri" htmlFor={filterId + "-filter-del-city"}>
              <Input
                id={filterId + "-filter-del-city"}
                value={teslimatSehir}
                onChange={(e) => onTeslimatSehirChange(e.target.value)}
                placeholder="Ör: Ankara, İstanbul..."
              />
            </Field>
          ) : null}
          {onUretimSehirChange ? (
            <Field label="Üretim yöresi" htmlFor={filterId + "-filter-orig-city"}>
              <Input
                id={filterId + "-filter-orig-city"}
                value={uretimSehir}
                list={filterId + "-origins"}
                onChange={(e) => onUretimSehirChange(e.target.value)}
                placeholder="Yöre seç veya yaz"
              />
              <datalist id={filterId + "-origins"}>
                {origins.map(item => <option key={item.sehir} value={item.sehir}>{item.urunSayisi} ürün</option>)}
              </datalist>
            </Field>
          ) : null}
        </div>
      ) : null}

      <h3 className="filter-group">Fiyat aralığı</h3>
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <Field label="En az (₺)" htmlFor={filterId + "-filter-min"}>
            <Input
              id={filterId + "-filter-min"}
              type="number"
              min="0"
              value={minPrice}
              onChange={(event) => onMinPriceChange(event.target.value)}
              placeholder="0"
            />
          </Field>
          <Field label="En çok (₺)" htmlFor={filterId + "-filter-max"}>
            <Input
              id={filterId + "-filter-max"}
              type="number"
              min="0"
              value={maxPrice}
              onChange={(event) => onMaxPriceChange(event.target.value)}
              placeholder="2000"
            />
          </Field>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "0-250 ₺", min: "0", max: "250" },
            { label: "250-500 ₺", min: "250", max: "500" },
            { label: "500+ ₺", min: "500", max: "" },
          ].map((preset) => {
            const active = minPrice === preset.min && maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  if (active) {
                    onMinPriceChange("");
                    onMaxPriceChange("");
                  } else {
                    onMinPriceChange(preset.min);
                    onMaxPriceChange(preset.max);
                  }
                }}
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition",
                  active
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-white text-muted-foreground hover:border-primary/40",
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Minimum Puan
        </p>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "Tümü", value: null },
            { label: "3★+", value: 3 },
            { label: "4★+", value: 4 },
            { label: "4.5★+", value: 4.5 },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => onMinRatingChange(opt.value)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                minRating === opt.value
                  ? "border-amber-500 bg-amber-50 text-amber-900"
                  : "border-border bg-white text-muted-foreground hover:border-amber-300",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 border-t border-border pt-3">
        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(event) => onOnlyInStockChange(event.target.checked)}
            className="size-4 accent-primary"
          />
          <span>Sadece stokta olanlar</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(event) => onVerifiedOnlyChange(event.target.checked)}
            className="size-4 accent-primary"
          />
          <span>Sadece doğrulanmış üreticiler</span>
        </label>
        {onSadeceYeniHasatChange ? (
          <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold">
            <input
              type="checkbox"
              checked={sadeceYeniHasat}
              onChange={(event) => onSadeceYeniHasatChange(event.target.checked)}
              className="size-4 accent-primary"
            />
            <span>Sadece yeni hasat ürünler</span>
          </label>
        ) : null}
        {onSadeceEldenTeslimChange ? (
          <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold">
            <input
              type="checkbox"
              checked={sadeceEldenTeslim}
              onChange={(event) => onSadeceEldenTeslimChange(event.target.checked)}
              className="size-4 accent-primary"
            />
            <span>Sadece elden teslim uygun</span>
          </label>
        ) : null}
        {onSadeceKargoluChange ? (
          <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold">
            <input
              type="checkbox"
              checked={sadeceKargolu}
              onChange={(event) => onSadeceKargoluChange(event.target.checked)}
              className="size-4 accent-primary"
            />
            <span>Sadece kargo ile gönderim</span>
          </label>
        ) : null}
      </div>
    </Card>
  );
}

function SmartAlternativesSection({
  alternatives,
  onSelectProduct,
  onOpenStorefront,
  onOpenOpenMarketModal,
  onJoinOrtakAlim,
}: {
  alternatives: SmartAlternativesDto;
  onSelectProduct: (product: ProductDto) => void;
  onOpenStorefront: (saticiId: string) => void;
  onOpenOpenMarketModal?: () => void;
  onJoinOrtakAlim?: (campaign: OrtakAlimDto) => void;
}) {
  const hasAny =
    (alternatives.ayniYoredenUrunler?.length ?? 0) > 0 ||
    (alternatives.sehreGonderimYapanlar?.length ?? 0) > 0 ||
    (alternatives.stoguTukenenUrunler?.length ?? 0) > 0 ||
    (alternatives.aktifOrtakAlimlar?.length ?? 0) > 0 ||
    (alternatives.planliGonderimler?.length ?? 0) > 0 ||
    Boolean(alternatives.benimIcinBulOnerisi?.urunBulunamadi);

  if (!hasAny) {
    return null;
  }

  return (
    <Card className="space-y-4 rounded-2xl border-emerald-200/80 bg-[linear-gradient(135deg,#f6fbf4_0%,#ffffff_100%)] p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-primary">
            <Sparkles className="size-3.5" aria-hidden />
            Akıllı Alternatifler & Öneriler
          </span>
          <h3 className="mt-1 text-base font-bold text-brand-brown">
            Bölgesel Seçenekler ve Yaklaşan Sevkiyatlar
          </h3>
        </div>
        {alternatives.benimIcinBulOnerisi?.urunBulunamadi && onOpenOpenMarketModal ? (
          <Button
            type="button"
            size="sm"
            onClick={onOpenOpenMarketModal}
            className="rounded-xl text-xs font-semibold"
          >
            <Sparkles className="size-3.5" aria-hidden />
            Benim İçin Bul Aç
          </Button>
        ) : null}
      </div>

      {alternatives.benimIcinBulOnerisi?.urunBulunamadi ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs font-semibold text-amber-950">
          {alternatives.benimIcinBulOnerisi.arananUrunAdi
            ? `"${alternatives.benimIcinBulOnerisi.arananUrunAdi}" için`
            : "Aramanız için"}{" "}
          {alternatives.benimIcinBulOnerisi.teslimatSehir
            ? `${alternatives.benimIcinBulOnerisi.teslimatSehir} teslimatlı `
            : ""}
          uygun üreticilere açık talep gönderebilirsiniz.
        </p>
      ) : null}

      {[
        { title: "Aynı Yöreden Benzer Ürünler", list: alternatives.ayniYoredenUrunler },
        { title: "Şehrine Gönderim Yapan Üreticiler", list: alternatives.sehreGonderimYapanlar },
        { title: "Stoğu Tükenen / Alarm Kurabileceğin Ürünler", list: alternatives.stoguTukenenUrunler },
      ]
        .filter((group) => group.list.length > 0)
        .map((group) => (
          <div key={group.title} className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {group.title}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {group.list.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-white p-2.5 text-left transition hover:border-primary/40 hover:bg-emerald-50/30"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-brand-brown">{item.adi}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {sellerName(item)} · {productLocation(item)}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-primary tabular-nums">
                    {formatPrice(item.fiyat)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}

      {alternatives.planliGonderimler.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Şehrine Planlanan Üretici Sevkiyatları
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {alternatives.planliGonderimler.slice(0, 4).map((ship) => (
              <div
                key={ship.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/40 p-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-brand-brown">{ship.baslik}</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {ship.menseiSehir} → {ship.hedefSehir} · Sevk: {formatShortDate(ship.gonderimTarihi)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {ship.sogukZincirVarMi ? (
                    <Snowflake className="size-3.5 text-sky-700" aria-label="Soğuk zincir" />
                  ) : null}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 rounded-lg bg-white px-2 text-[11px] font-bold"
                    onClick={() => onOpenStorefront(ship.saticiId)}
                  >
                    Mağaza
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {alternatives.aktifOrtakAlimlar.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Katılabileceğin Ortak Alımlar
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {alternatives.aktifOrtakAlimlar.slice(0, 4).map((camp) => {
              const meta = ortakAlimStatusMeta(camp.durum);
              return (
                <div
                  key={camp.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-white p-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Badge variant={meta.variant} className="text-[10px]">
                        {meta.label}
                      </Badge>
                      <span className="truncate font-bold text-brand-brown">{camp.baslik}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {camp.mevcutKatilimci}/{camp.minimumKatilimci} katılımcı · {camp.toplamTalepMiktari} {camp.birim}
                    </p>
                  </div>
                  {onJoinOrtakAlim ? (
                    <Button
                      type="button"
                      size="sm"
                      className="h-7 shrink-0 rounded-lg px-2.5 text-[11px] font-semibold"
                      onClick={() => onJoinOrtakAlim(camp)}
                    >
                      Katıl
                    </Button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </Card>
  );
}
