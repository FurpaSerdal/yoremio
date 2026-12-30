"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, MapPin, Search, Sprout, Wheat } from "lucide-react";
import type { CategoryDto, OriginDto } from "@/lib/api";
import { cn } from "@/lib/utils";

const stories = [
  { image: "/pazar-bahce.webp", title: "Yöresinden,", accent: "sofrana.", label: "Yerel üretici pazarı", text: "Yöresel ürünleri keşfet, üreticisiyle doğrudan konuş." },
  { image: "/pazar-kahvalti.webp", title: "Köyden,", accent: "kahvaltına.", label: "Kahvaltı sofraları", text: "Yayla balından köy yumurtasına, güne yöresinden başla." },
  { image: "/yore-hasat.webp", title: "Bahçeden,", accent: "mutfağına.", label: "Sebze tezgâhı", text: "Mevsimin sebzelerini keşfet, hasat gününü üreticiye sor." },
];

function MarketStamp() {
  return (
    <svg className="market-stamp" viewBox="0 0 120 120" aria-hidden="true">
      <defs><path id="market-stamp-ring" d="M 60 60 m -41,0 a 41,41 0 1,1 82,0 a 41,41 0 1,1 -82,0" /></defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" />
      <circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" strokeDasharray="1 3" />
      <text fill="currentColor" fontSize="10.4" fontWeight="750" letterSpacing="2.15">
        <textPath href="#market-stamp-ring" textLength="256">YÖREMİO ✦ YEREL ÜRETİCİ PAZARI ✦ </textPath>
      </text>
      <path d="M36 70Q56 65 77 79M43 77Q52 75 61 82M56 71Q68 65 84 67M70 74L81 73M59 65Q59 56 51 52M59 60Q61 51 69 46"
        stroke="currentColor" strokeLinecap="round" fill="none" strokeWidth="2.2" />
      <path fill="currentColor" d="M55 56Q44 59 39 46Q56 45 55 56M61 53Q59 39 80 36Q76 54 61 53" />
    </svg>
  );
}

export function MarketplaceIntro({
  query, onQueryChange, origins, origin, onOriginChange, onSearch, onOpenDemand, onCollection,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  origins: OriginDto[];
  origin: string;
  onOriginChange: (value: string) => void;
  onSearch: () => void;
  onOpenDemand?: () => void;
  onCollection: (art: number) => void;
}) {
  const [slide, setSlide] = useState(0);
  const story = stories[slide];
  const change = (step: number) => setSlide(current => (current + step + stories.length) % stories.length);
  return (
    <section className="harvest" data-slide={slide} aria-label="Yöremio pazarı">
      <Image key={story.image} src={story.image} fill preload={slide === 0} unoptimized alt="" className="harvest-cover" />
      <MarketStamp />
      <div className="harvest-inner">
        <div aria-live="polite" aria-atomic="true">
          <p className="harvest-kicker"><Sprout size={19} aria-hidden /> {story.label}</p>
          <h1>{story.title}<br /><em>{story.accent}
            <svg viewBox="0 0 290 13" preserveAspectRatio="none" aria-hidden>
              <path d="M1 10Q95 -5 229 3L284 8Q292 10 278 10Q147 2 31 11L11 12Z" fill="currentColor" />
            </svg>
          </em></h1>
          <p className="harvest-description">{story.text}</p>
        </div>
        <form role="search" aria-label="Pazarda ara" className="harvest-search"
          onSubmit={(event) => { event.preventDefault(); onSearch(); }}>
          <label className="harvest-query">
            <Search size={19} aria-hidden />
            <input id="hero-product-search" type="search" aria-label="Ürün veya üretici ara"
              value={query} onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Ürün veya üretici ara" />
          </label>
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
          <button type="submit">Keşfet <ArrowRight size={17} aria-hidden /></button>
        </form>
        <div className="harvest-links">
          {slide === 0 ? onOpenDemand && (
            <button type="button" onClick={onOpenDemand} className="harvest-demand">
              <span>Aradığını bulamadın mı?</span> <strong>Teklif iste</strong> <ArrowUpRight size={15} aria-hidden />
            </button>
          ) : (
            <button type="button" className="harvest-demand" onClick={() => onCollection(slide === 1 ? 2 : 4)}>
              <strong>{slide === 1 ? "Kahvaltılıkları keşfet" : "Sebzelere göz at"}</strong> <ArrowUpRight size={15} aria-hidden />
            </button>
          )}
        </div>
      </div>
      <div className="harvest-controls">
        <span aria-hidden>0{slide + 1}</span>
        <div aria-hidden><i style={{ width: ((slide + 1) / stories.length) * 100 + "%" }} /></div>
        <span className="harvest-total" aria-hidden>03</span>
        <button type="button" onClick={() => change(-1)} aria-label="Önceki kapak"><ChevronLeft size={19} /></button>
        <button type="button" onClick={() => change(1)} aria-label="Sonraki kapak"><ChevronRight size={19} /></button>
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
            <button key={id ?? "all"} type="button" data-art={index} className={cn("category-tile", selected && "is-selected")}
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
