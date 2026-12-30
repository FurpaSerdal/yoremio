"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowUpRight, Film, Heart, MapPin, ShieldCheck, Star } from "lucide-react";
import type { ProductDto } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import { productImage, productLocation, sellerName } from "./types";
import styles from "./catalog-card.module.css";

export function CatalogCard({ product, favorite, favoritesEnabled, selected = false, horizontal = false, onOpen, onFavorite, onOpenStorefront }: {
  product: ProductDto;
  favorite: boolean;
  favoritesEnabled: boolean;
  selected?: boolean;
  horizontal?: boolean;
  onOpen: () => void;
  onFavorite: () => void;
  onOpenStorefront?: () => void;
}) {
  const hasReviews = (product.toplamPuan ?? 0) > 0;
  return (
    <article className={cn(styles.card, selected && styles.selected, horizontal && styles.horizontal)}>
      <div className={styles.media}>
        <button type="button" className={styles.imageButton} onClick={onOpen} aria-label={product.adi + " ürününü incele"}>
          <Image src={productImage(product)} alt={product.adi} fill sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 320px" className={styles.image} />
        </button>
        <div className={styles.labels}>
          {product.yeniHasatMi ? <span className={styles.harvest}>Yeni hasat</span> : null}
          {product.saticiDogrulanmis ? <span className={styles.verified} title="Doğrulanmış üretici"><ShieldCheck size={14} aria-hidden /><span>Doğrulanmış</span></span> : null}
        </div>
        {favoritesEnabled ? <button type="button" className={cn(styles.favorite, favorite && styles.saved)} onClick={onFavorite} aria-pressed={favorite} aria-label={favorite ? "Favorilerden çıkar" : "Favorilere ekle"}><Heart size={18} fill={favorite ? "currentColor" : "none"} aria-hidden /></button> : null}
        {(product.videolar?.length ?? 0) > 0 ? <span className={styles.video}><Film size={13} aria-hidden /> Videolu</span> : null}
      </div>
      <div className={styles.body}>
        <p className={styles.location}><MapPin size={12} aria-hidden /><span>{productLocation(product)}</span></p>
        <button type="button" onClick={onOpen} className={styles.titleButton}><h3>{product.adi}</h3></button>
        {onOpenStorefront ? <button type="button" onClick={onOpenStorefront} className={styles.seller}>{sellerName(product)}</button> : <p className={styles.seller}>{sellerName(product)}</p>}
        <div className={styles.rating}>{hasReviews ? <><Star size={12} fill="currentColor" aria-hidden /><strong>{(product.ortalamaPuan ?? 0).toFixed(1)}</strong><span>({product.toplamPuan})</span></> : <span>Henüz değerlendirilmedi</span>}</div>
        {horizontal && product.aciklama ? <p className={styles.description}>{product.aciklama}</p> : null}
        <div className={styles.bottom}>
          <div className={styles.price}><strong>{formatPrice(product.fiyat)}</strong>{product.birimMiktar ? <span>/ {product.birimMiktar}</span> : null}</div>
          {product.stokMiktari <= 0 ? <span className={styles.stock}>Stok bekleniyor</span> : null}
        </div>
        <button type="button" className={styles.open} onClick={onOpen}>Ürünü incele <ArrowUpRight size={16} aria-hidden /></button>
      </div>
    </article>
  );
}

export function CatalogSkeleton({ count = 8 }: { count?: number }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 4000);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div role="status">
      <p className={slow ? "mb-4 text-sm text-muted-foreground" : "sr-only"}>
        {slow ? "İlk açılış biraz uzun sürebilir. Ürünler yükleniyor…" : "Ürünler yükleniyor"}
      </p>
      <div className="catalog-grid">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className={styles.skeleton} aria-hidden><div /><span /><span /><span /></div>
        ))}
      </div>
    </div>
  );
}
