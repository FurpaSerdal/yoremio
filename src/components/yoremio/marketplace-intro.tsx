"use client";

import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight, Leaf, MapPin, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CategoryDto } from "@/lib/api";
import { getCategoryImage, type Screen } from "./types";

export function MarketplaceIntro({ query, onQueryChange, onSearch, onNavigate, onOpenDemand }: {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  onNavigate: (screen: Screen) => void;
  onOpenDemand?: () => void;
}) {
  return (
    <section className="market-intro" aria-labelledby="market-intro-title">
      <div className="market-intro-copy">
        <p className="eyebrow"><span className="eyebrow-line" /> TOPRAĞINDAN, TAM DA YERİNDEN</p>
        <h1 id="market-intro-title">İyi ürünün<br />bir <em>hikâyesi</em> var.</h1>
        <p className="hero-description">Yöresinin lezzetini, emeğini veren üreticiden keşfet. Tanış, konuş, sofrana gelecek ürünü birlikte seç.</p>
        <form role="search" className="hero-search" onSubmit={(event) => { event.preventDefault(); onSearch(); }}>
          <Search className="hero-search-icon" size={20} aria-hidden />
          <label className="sr-only" htmlFor="hero-product-search">Yöresel ürün ara</label>
          <input id="hero-product-search" type="search" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Bugün ne keşfetmek istersin?" />
          <Button type="submit">Keşfet <ArrowRight aria-hidden /></Button>
        </form>
        <div className="hero-suggestions"><span>Çok sevilenler</span>{["Yayla balı", "Tulum peyniri", "Zeytinyağı"].map((term) => <button key={term} type="button" onClick={() => { onQueryChange(term); onNavigate("discover"); }}>{term}</button>)}</div>
        <div className="hero-promises"><span><Leaf size={16} aria-hidden /> Yerel üretim</span><span><ShieldCheck size={16} aria-hidden /> Üreticiyi tanı</span><span><MapPin size={16} aria-hidden /> Yöresinden keşfet</span></div>
      </div>
      <div className="market-intro-visual">
        <div className="market-intro-image">
          <Image src="/hero-market-1600.jpg" alt="Yerel pazardan mevsiminde sebzeler ve yöresel ürünler" fill sizes="(max-width: 767px) 100vw, 50vw" priority className="object-cover" />
          <div className="hero-image-caption"><span>HER YÖRENİN BAŞKA BİR GÜZELLİĞİ VAR</span><p>Yöresinden,<br /><em>sevgilerle.</em></p></div>
          <span className="hero-image-label"><Leaf size={14} aria-hidden /> Yöremio ile tanış</span>
        </div>
        {onOpenDemand ? <button type="button" onClick={onOpenDemand} className="hero-demand"><span className="hero-demand-icon"><Search size={20} aria-hidden /></span><span><strong>Aklındaki ürünü birlikte bulalım.</strong><span>İhtiyacını anlat, üreticilerden teklif al.</span></span><ArrowUpRight size={20} aria-hidden /></button> : null}
      </div>
      <a href="#market-categories" className="intro-scroll"><ArrowDown size={14} aria-hidden /> Güzel bir keşifle başla</a>
    </section>
  );
}

export function MarketplaceCategories({ categories, selectedId, onSelect }: {
  categories: CategoryDto[];
  selectedId: number | null;
  onSelect: (categoryId: number | null) => void;
}) {
  return (
    <section id="market-categories" className="market-categories" aria-labelledby="categories-title">
      <div className="section-heading"><div><p className="eyebrow">HER SOFRAYA BİR YÖRE</p><h2 className="section-title" id="categories-title">Canın ne çekiyor?</h2></div><p className="section-description">Küçük bir keşif, güzel bir tanışma.</p></div>
      <div className="category-ribbon scroll-shelf" aria-label="Ürün kategorileri">
        <button type="button" className={cn("category-tile", selectedId === null && "is-selected")} aria-pressed={selectedId === null} onClick={() => onSelect(null)}><span className="category-picture category-all"><Leaf size={32} strokeWidth={1.4} aria-hidden /></span><span>Tüm lezzetler</span><span>Hepsini keşfet</span></button>
        {categories.map((category, index) => <button key={category.id} type="button" className={cn("category-tile", selectedId === category.id && "is-selected")} aria-pressed={selectedId === category.id} onClick={() => onSelect(selectedId === category.id ? null : category.id)}><span className="category-picture"><Image src={getCategoryImage(category, index)} alt="" fill sizes="110px" className="object-cover" /></span><span>{category.adi}</span><span>{typeof category.urunSayisi === "number" ? category.urunSayisi + " ürün" : "Keşfet"}</span></button>)}
      </div>
    </section>
  );
}
