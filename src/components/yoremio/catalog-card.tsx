"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowUpRight, Film, Heart, Images, MapPin, ShieldCheck, Star, Store } from "lucide-react";
import type { ProductDto } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import { isSample, mediaImageSrc, productLocation, sellerName } from "./types";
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
  const [photoIndex, setPhotoIndex] = useState(0);
  const [failedPhoto, setFailedPhoto] = useState("");
  const sample = isSample(product);
  const count = product.resimler?.length ?? 0;
  const src = mediaImageSrc(product.resimler?.[photoIndex]?.url ?? product.resimler?.[0]?.url);
  const hasReviews = product.toplamPuan > 0;
  return (
    <article className={cn(styles.card, selected && styles.selected, horizontal && styles.horizontal)}>
      <div className={styles.media}>
        <button type="button" className={styles.imageButton} onClick={onOpen} aria-label={product.adi + " ürününü incele"}>
          <Image src={failedPhoto === src ? mediaImageSrc() : src} alt={product.adi} fill
            onError={() => setFailedPhoto(src)}
            sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 320px" className={styles.image} />
        </button>
        <div className={styles.labels}>
          {sample && <span>Örnek ilan</span>}
          {product.yeniHasatMi && <span className={styles.harvest}>Yeni hasat</span>}
        </div>
        {favoritesEnabled && (
          <button type="button" className={cn(styles.favorite, favorite && styles.saved)} onClick={onFavorite}
            aria-pressed={favorite} aria-label={favorite ? "Favorilerden çıkar" : "Favorilere ekle"}>
            <Heart size={18} fill={favorite ? "currentColor" : "none"} aria-hidden />
          </button>
        )}
        {count > 1 && !sample && (
          <button type="button" className={styles.more} aria-label={product.adi + " sonraki fotoğraf"}
            onClick={() => setPhotoIndex(i => (i + 1) % count)}>
            <Images size={14} aria-hidden /><span aria-live="polite">{photoIndex + 1}/{count}</span>
          </button>
        )}
        {(product.videolar?.length ?? 0) > 0 && <span className={styles.video}><Film size={13} aria-hidden /> Video</span>}
      </div>
      <div className={styles.body}>
        <div className={styles.meta}>
          <span className={styles.location}><MapPin size={13} aria-hidden />{productLocation(product)}</span>
          {hasReviews && <span className={styles.rating} title={product.toplamPuan + " değerlendirme"}>
            <Star size={13} fill="currentColor" aria-hidden />
            {product.ortalamaPuan.toFixed(1).replace(".", ",")} <small>({product.toplamPuan})</small>
          </span>}
        </div>
        <h3><button type="button" onClick={onOpen} className={styles.titleButton}>{product.adi}</button></h3>
        <div className={styles.seller}>
          <Store size={14} aria-hidden />
          {onOpenStorefront ? <button type="button" onClick={onOpenStorefront}>{sellerName(product)}</button> : <span>{sellerName(product)}</span>}
          {product.saticiDogrulanmis && <ShieldCheck size={15} color="var(--primary)" aria-label="Doğrulanmış üretici" />}
        </div>
        {horizontal && product.aciklama && <p className={styles.description}>{product.aciklama}</p>}
        <div className={styles.bottom}>
          <p className={styles.price}>
            <strong>{formatPrice(product.fiyat)}</strong>
            {product.birimMiktar && <span>/ {product.birimMiktar}</span>}
            {product.stokMiktari <= 0 && <span className={styles.stock}>Stok bekleniyor</span>}
          </p>
          <button type="button" className={styles.open} onClick={onOpen} aria-label={product.adi + " ayrıntıları"}>
            <span>İncele</span><ArrowUpRight size={17} aria-hidden />
          </button>
        </div>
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
