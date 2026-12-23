"use client";

import Image from "next/image";
import { ArrowDown, ArrowRight, Leaf, MapPin, Search, ShieldCheck, Sprout } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CategoryDto } from "@/lib/api";
import { getCategoryImage, type Screen } from "@/components/yoremio/types";

export function MarketplaceIntro({
  query,
  onQueryChange,
  onSearch,
  onNavigate,
  onOpenDemand,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  onNavigate: (screen: Screen) => void;
  onOpenDemand?: () => void;
}) {
  return (
    <section className="market-intro">
      <div className="market-intro-copy">
        <p className="eyebrow"><span className="size-1.5 rounded-full bg-primary" /> TOPRAĞINDAN, TAM DA YERİNDEN.</p>
        <h1 className="mt-6 font-serif text-[clamp(2.8rem,5.4vw,5.2rem)] leading-[1.06] font-medium tracking-[-0.055em] text-ink">
          İyi ürünün<br />bir <em className="font-normal text-primary">hikâyesi</em> var.
        </h1>
        <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
          Yöresinin lezzetini, emeğini veren üreticiden keşfet. Tanış, konuş, sofrana gelecek ürünü birlikte seç.
        </p>
        <form
          role="search"
          className="hero-search mt-8"
          onSubmit={(event) => { event.preventDefault(); onSearch(); }}
        >
          <Search className="ml-4 size-5 shrink-0 text-primary" aria-hidden />
          <label className="sr-only" htmlFor="hero-product-search">Yöresel ürün ara</label>
          <input
            id="hero-product-search"
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Bal, peynir, zeytin…"
            className="min-w-0 flex-1 bg-transparent px-3 py-4 text-sm outline-none placeholder:text-muted-foreground"
          />
          <Button type="submit" className="mr-1.5 h-11 rounded-xl px-4 sm:px-5">Keşfet <ArrowRight aria-hidden /></Button>
        </form>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <span>Biraz ilham:</span>
          {["Yayla balı", "Tulum peyniri", "Zeytinyağı"].map((term) => (
            <button key={term} type="button" className="border-b border-primary/25 pb-0.5 font-semibold text-primary hover:border-primary" onClick={() => { onQueryChange(term); onNavigate("discover"); }}>{term}</button>
          ))}
        </div>
        <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border pt-5 text-xs font-semibold text-muted-foreground">
          <span className="inline-flex items-center gap-2"><Leaf className="size-4 text-primary" aria-hidden /> Yerel üretim</span>
          <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-primary" aria-hidden /> Üreticiyi tanı</span>
          <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-primary" aria-hidden /> Yöresinden keşfet</span>
        </div>
      </div>
      <div className="market-intro-visual">
        <div className="market-intro-image">
          <Image src="/hero-market-1600.jpg" alt="Yerel pazardan mevsiminde sebzeler ve yöresel ürünler" fill sizes="(max-width: 767px) 200vw, 100vw" priority className="object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-7 pt-20 pb-20 text-white">
            <p className="text-[10px] font-semibold tracking-[0.22em] text-white/80">YÖREMİO İLE TANIŞ</p>
            <p className="mt-2 font-serif text-3xl leading-tight font-medium">Her yörenin başka<br />bir güzelliği var.</p>
          </div>
        </div>
        <div className="origin-stamp" aria-hidden><Sprout className="size-7" /><span>YERELDEN<br /><strong>sevgilerle.</strong></span></div>
        {onOpenDemand ? (
          <button type="button" onClick={onOpenDemand} className="hero-demand group">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-primary"><Search className="size-4" aria-hidden /></span>
            <span className="min-w-0 text-left"><strong className="block text-sm font-bold text-ink">Aklında bir ürün mü var?</strong><span className="mt-0.5 block text-xs text-muted-foreground">İhtiyacını anlat, üreticiler teklif versin.</span></span>
            <ArrowRight className="ml-auto size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden />
          </button>
        ) : null}
      </div>
      <button type="button" className="intro-scroll" onClick={() => document.getElementById("market-categories")?.scrollIntoView({ behavior: "smooth" })}><ArrowDown className="size-3.5" aria-hidden /> Yöreleri birlikte keşfedelim</button>
    </section>
  );
}

export function MarketplaceCategories({ categories, selectedId, onSelect }: {
  categories: CategoryDto[];
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}) {
  return (
    <section id="market-categories" aria-labelledby="categories-title" className="market-categories">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div><p className="eyebrow">SOFRANA YAKIŞANLAR</p><h2 id="categories-title" className="section-title mt-2">Neyi keşfetmek istersin?</h2></div>
        {selectedId !== null ? <Button type="button" variant="ghost" size="sm" onClick={() => onSelect(null)}>Tüm kategoriler <ArrowRight aria-hidden /></Button> : null}
      </div>
      <div className="category-ribbon scroll-shelf">
        <button type="button" aria-pressed={selectedId === null} onClick={() => onSelect(null)} className={cn("category-tile", selectedId === null && "is-selected")}>
          <span className="category-picture grid place-items-center bg-secondary"><Sprout className="size-8 text-primary" strokeWidth={1.3} aria-hidden /></span>
          <span className="mt-3 block text-sm font-bold">Tüm ürünler</span><span className="mt-1 block text-xs text-muted-foreground">Yöre yöre keşfet</span>
        </button>
        {categories.map((category, index) => (
          <button key={category.id} type="button" aria-pressed={selectedId === category.id} onClick={() => onSelect(category.id)} className={cn("category-tile", selectedId === category.id && "is-selected")}>
            <span className="category-picture relative"><Image src={getCategoryImage(category, index)} alt="" fill sizes="100px" className="object-cover transition-transform duration-500 group-hover:scale-105" /></span>
            <span className="mt-3 block text-sm font-bold">{category.adi}</span>
            {typeof category.urunSayisi === "number" ? <span className="mt-1 block text-xs text-muted-foreground">{category.urunSayisi} ürün</span> : null}
          </button>
        ))}
      </div>
    </section>
  );
}
