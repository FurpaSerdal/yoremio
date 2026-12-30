"use client";

import Image from "next/image";
import { ArrowRight, ArrowUpRight, ChevronDown, MapPin, Search, Sprout, Wheat } from "lucide-react";
import type { CategoryDto, OriginDto } from "@/lib/api";
import { cn } from "@/lib/utils";

export function MarketplaceIntro({
  query, onQueryChange, origins, origin, onOriginChange, onSearch, onOpenDemand,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  origins: OriginDto[];
  origin: string;
  onOriginChange: (value: string) => void;
  onSearch: () => void;
  onOpenDemand?: () => void;
}) {
  return (
    <section className="harvest" aria-labelledby="market-intro-title">
      <Image src="/yore-hasat.webp" fill preload unoptimized alt="" className="harvest-cover" />
      <div className="site-container harvest-inner">
        <p className="harvest-kicker"><Sprout size={19} aria-hidden /> YEREL ÜRETİCİ PAZARI</p>
        <h1 id="market-intro-title">Yöresinden,<br /><em>sofrana.</em></h1>
        <p className="harvest-description">Yöresel lezzetleri keşfet, üreticisiyle doğrudan konuş.</p>
        <form role="search" aria-label="Pazarda ara" className="harvest-search"
          onSubmit={(event) => { event.preventDefault(); onSearch(); }}>
          <label className="harvest-query">
            <Search size={19} aria-hidden />
            <input id="hero-product-search" type="search" aria-label="Ürün veya üretici ara"
              value={query} onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Ürün veya üretici ara" />
          </label>
          {origins.length > 0 || origin ? (
            <label className="harvest-origin">
              <MapPin size={16} aria-hidden />
              <span aria-hidden>{origin || "Tüm yöreler"}</span>
              <ChevronDown size={15} aria-hidden />
              <select value={origin} onChange={event => onOriginChange(event.target.value)} aria-label="Üretim yöresi">
                <option value="">Tüm yöreler</option>
                {origin && !origins.some(item => item.sehir === origin) && <option>{origin}</option>}
                {origins.map(item => (
                  <option key={item.sehir} value={item.sehir}>
                    {item.sehir} ({item.urunSayisi} ürün)
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <button type="submit">Keşfet <ArrowRight size={17} aria-hidden /></button>
        </form>
        {onOpenDemand && <button type="button" onClick={onOpenDemand} className="harvest-demand">
          <span>Aradığını bulamadın mı?</span> <strong>Üreticiden teklif iste</strong> <ArrowUpRight size={15} aria-hidden />
        </button>}
      </div>
    </section>
  );
}

export function categoryArt(category: CategoryDto | null) {
  if (!category) return { index: 0, name: "Tüm ürünler" };
  const name = category.adi.trim();
  const key = name.toLocaleLowerCase("tr-TR").replaceAll("ı", "i").replaceAll("ü", "u");
  if (/bakliyat|nohut|mercimek/.test(key)) return { index: 1, name };
  if (/kahvalti|^bal$|yumurta/.test(key)) return { index: 2, name: key === "kahvaltilik" ? "Kahvaltılık" : name };
  if (/meyve|elma/.test(key)) return { index: 3, name };
  if (/sebze|domates/.test(key)) return { index: 4, name };
  if (/sut|peynir/.test(key)) return { index: 5, name: key === "sut urunleri" ? "Süt ürünleri" : name };
  return { index: -1, name };
}

export function CategoryIllustration({ index }: { index: number }) {
  if (index < 0) return <Wheat size={30} aria-hidden />;
  const position = (index % 3) * 50 + "% " + Math.floor(index / 3) * 100 + "%";
  return <span className="category-art" aria-hidden style={{ backgroundPosition: position }} />;
}

export function MarketplaceCategories({ categories, selectedId, onSelect }: {
  categories: CategoryDto[];
  selectedId: number | null;
  onSelect: (categoryId: number | null) => void;
}) {
  return (
    <nav id="market-categories" className="market-categories" aria-label="Ürün kategorileri">
      <div className="site-container category-ribbon scroll-shelf">
        {[null, ...categories].map(category => {
          const { index, name } = categoryArt(category);
          const id = category?.id ?? null;
          const selected = selectedId === id;
          return (
            <button key={id ?? "all"} type="button" className={cn("category-tile", selected && "is-selected")}
              aria-pressed={selected} onClick={() => onSelect(selected ? null : id)}>
              <CategoryIllustration index={index} />
              <span>{name}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
