"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowRight, Bell, Check, ChevronLeft, ChevronRight, CircleCheck,
  Handshake, Heart, MapPin, MessageCircle, Minus, Play, Plus, Send,
  Share2, ShieldCheck, Star, Store, Truck, X,
} from "lucide-react";
import { yoremioApi, type ProductDto } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { useDialog } from "@/lib/use-dialog";
import { apiErrorInfo, isSample, mediaImageSrc, mediaVideoSrc, productImage, productLocation, sellerName } from "./types";
import { productLink, type ProductDraft } from "./use-product-link";
import styles from "./product-dialog.module.css";

type Props = {
  id: number;
  draft?: ProductDraft;
  catalog: ProductDto[];
  busy: boolean;
  guest: boolean;
  buyer: boolean;
  viewerId?: string;
  demandEnabled: boolean;
  chatEnabled: boolean;
  reviewsEnabled: boolean;
  favoritesEnabled: boolean;
  favorites: Set<number>;
  stockAlerts: Set<number>;
  priceAlerts: Set<number>;
  following: Set<string>;
  onClose: () => void;
  onOpen: (product: ProductDto) => void;
  onLogin: (draft: ProductDraft) => void;
  onDemand: (product: ProductDto, amount: number, note?: string) => Promise<boolean>;
  onDemands: () => void;
  onStore: (sellerId: string) => void;
  onReviews: (product: ProductDto) => void;
  onChat: (product: ProductDto) => void;
  onFavorite: (id: number) => void;
  onFollow: (sellerId: string) => void;
  onStock: (product: ProductDto) => void;
  onPrice: (product: ProductDto, price: number) => void;
};

type Showcase = Awaited<ReturnType<typeof yoremioApi.showcase>>;

export function ProductDialog(props: Props) {
  const { id, catalog, onClose, onOpen } = props;
  const dialog = useDialog(true, onClose);
  const [data, setData] = useState<Showcase>();
  const [failure, setFailure] = useState<"missing" | "connection">();
  const [attempt, setAttempt] = useState(0);
  const [shareState, setShareState] = useState<"copied" | "manual">();
  const index = catalog.findIndex(item => item.id === id);
  const current = data?.urun ?? catalog[index];

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      controller.abort();
      setFailure("connection");
    }, 45000);
    yoremioApi.showcase(id, controller.signal)
      .then(result => { if (!controller.signal.aborted) setData(result); })
      .catch(error => {
        if (!controller.signal.aborted) setFailure(apiErrorInfo(error).status === 404 ? "missing" : "connection");
      })
      .finally(() => window.clearTimeout(timer));
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [id, attempt]);

  async function share() {
    const url = productLink(id);
    try {
      if (navigator.share) {
        await navigator.share({ title: current?.adi, url });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareState("copied");
    } catch {
      setShareState("manual");
    }
  }

  return (
    <div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true"
      aria-label={(current?.adi ?? "Yöremio") + " ürün ayrıntıları"} className={styles.overlay}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className={styles.sheet}>
        <div className={styles.toolbar}>
          {index >= 0 && catalog.length > 1 && <>
            <button aria-label="Önceki ürün" disabled={!index} onClick={() => onOpen(catalog[index - 1])}><ChevronLeft /></button>
            <button aria-label="Sonraki ürün" disabled={index === catalog.length - 1} onClick={() => onOpen(catalog[index + 1])}><ChevronRight /></button>
          </>}
          <span className={styles.trail}>{current?.kategoriAdi || "Ürün ayrıntıları"}</span>
          {data && <button onClick={share} aria-label="Ürünü paylaş" aria-live="polite">
            {shareState === "copied" ? <><Check /> Kopyalandı</> : <><Share2 /> Paylaş</>}
          </button>}
          <button onClick={onClose} aria-label="Detayı kapat"><X /></button>
        </div>
        {shareState === "manual" && <input aria-label="Ürün bağlantısı" readOnly value={productLink(id)} onFocus={e => e.target.select()} />}
        <div className={styles.scroll}>
          {failure ? (
            <div className={styles.notice} role="alert">
              <h2>{failure === "missing" ? "Bu ürün artık yayında değil" : "Ürün bilgilerine ulaşamadık"}</h2>
              {failure === "connection" && <button className={styles.primary} onClick={() => { setFailure(undefined); setAttempt(x => x + 1); }}>Tekrar dene</button>}
              <button onClick={onClose}>Ürünlere dön</button>
            </div>
          ) : !data ? (
            <div className={styles.notice} role="status">Güncel fiyat ve stok kontrol ediliyor…</div>
          ) : (
            <>
              <Details {...props} product={data.urun} />
              {data.benzerUrunler.length > 0 && (
                <section className={styles.related}>
                  <h3>Bunlara da göz at</h3>
                  <div>
                    {data.benzerUrunler.map(item => (
                      <button key={item.id} onClick={() => onOpen(item)}>
                        <Image src={productImage(item)} width={58} height={58} alt="" />
                        <span>{item.adi}<b>{formatPrice(item.fiyat)}</b></span>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Gallery({ product }: { product: ProductDto }) {
  const [index, setIndex] = useState(0);
  const media = [
    ...(product.resimler ?? []).map(item => ({ video: false, src: mediaImageSrc(item.url) })),
    ...(product.videolar ?? []).map(item => ({ video: true, src: mediaVideoSrc(item.url) })),
  ].filter(item => item.src);
  const active = media[index] ?? { video: false, src: productImage(product) };
  return (
    <div className={styles.gallery}>
      <div className={styles.frame}>
        {active.video ? <video key={active.src} src={active.src} controls playsInline preload="metadata" />
          : <Image src={active.src} alt={product.adi} fill sizes="(max-width: 740px) 100vw, 465px" loading="eager" />}
        {isSample(product) ? <span>Örnek ilan · Temsili görsel</span> : product.yeniHasatMi && <span>Yeni hasat</span>}
      </div>
      {media.length > 1 && <div className={styles.thumbs}>
        {media.map((item, i) => (
          <button key={i} onClick={() => setIndex(i)} aria-pressed={index === i} aria-label={(item.video ? "Video " : "Fotoğraf ") + (i + 1)}>
            {item.video ? <Play /> : <Image src={item.src} width={52} height={52} alt="" />}
          </button>
        ))}
      </div>}
    </div>
  );
}

function Details(props: Props & { product: ProductDto }) {
  const { product: p, guest, buyer, draft } = props;
  const max = Math.max(0, Math.min(p.stokMiktari, 100000));
  const [amount, setAmount] = useState(Math.min(max, Math.max(1, draft?.amount ?? 1)));
  const [note, setNote] = useState(draft?.note ?? "");
  const [price, setPrice] = useState(draft?.price);
  const [sent, setSent] = useState(false);
  const favorite = props.favorites.has(p.id);
  const following = props.following.has(p.saticiId);
  const canRequest = (buyer || guest) && p.saticiId !== props.viewerId;
  const canChat = props.chatEnabled && props.viewerId !== p.saticiId;
  const login = () => props.onLogin({ amount, note, price });
  const chat = <button className={styles.secondary} onClick={() => guest ? login() : props.onChat(p)}>
    <MessageCircle /> Üreticiye sor
  </button>;
  return (
    <div className={styles.details}>
      <Gallery product={p} />
      <div className={styles.info}>
        <div className={styles.meta}>
          <MapPin /> {productLocation(p)}
          {props.reviewsEnabled && <button onClick={() => props.onReviews(p)}>
            <Star /> {p.toplamPuan ? p.ortalamaPuan.toFixed(1) + " · " : ""}{p.toplamYorum || 0} yorum
          </button>}
        </div>
        <div className={styles.heading}>
          <h2>{p.adi}</h2>
          {canRequest && props.favoritesEnabled && <button aria-label={favorite ? "Favoriden çıkar" : "Favorilere ekle"}
            aria-pressed={favorite} onClick={() => guest ? login() : props.onFavorite(p.id)}>
            <Heart fill={favorite ? "currentColor" : "none"} />
          </button>}
        </div>
        <div className={styles.price}>
          <strong>{formatPrice(p.fiyat)}</strong> {p.birimMiktar && <span>/ {p.birimMiktar}</span>}
          <small>{max ? p.stokMiktari + " adet stokta" : "Stok tükendi"}</small>
        </div>
        <div className={styles.seller}>
          <button onClick={() => props.onStore(p.saticiId)}>
            <Store /><span>{sellerName(p)}</span>
            {p.saticiDogrulanmis && <ShieldCheck aria-label="Doğrulanmış üretici" />}<ChevronRight />
          </button>
          {canRequest && <button aria-pressed={following} onClick={() => guest ? login() : props.onFollow(p.saticiId)}>
            {following ? "Takiptesin" : "Takip et"}
          </button>}
        </div>
        {p.aciklama && <p className={styles.copy}>{p.aciklama}</p>}
        <div className={styles.shipping}>
          {p.kargoVarMi && <span><Truck /> Kargo</span>}
          {p.eldenTeslimVarMi && <span><Handshake /> Elden teslim</span>}
          {p.teslimatSecenekleri && <span>{p.teslimatSecenekleri}</span>}
          {p.gonderimSehirleri && <p>Gönderim yapılan iller · {p.gonderimSehirleri}</p>}
        </div>
        {sent ? (
          <div className={styles.order} role="status">
            <strong><CircleCheck /> Talebin üreticiye iletildi</strong>
            <p>Üreticinin teklifini Taleplerim ekranından takip edebilirsin.</p>
            <button className={styles.primary} onClick={props.onDemands}>Taleplerime git <ArrowRight /></button>
          </div>
        ) : canRequest && props.demandEnabled && max > 0 ? (
          <div className={styles.order}>
            <div className={styles.row}>
              <div className={styles.counter}>
                <button aria-label="Miktarı azalt" disabled={props.busy || amount <= 1} onClick={() => setAmount(amount - 1)}><Minus /></button>
                <b>{amount}</b>
                <button aria-label="Miktarı artır" disabled={props.busy || amount >= max} onClick={() => setAmount(amount + 1)}><Plus /></button>
              </div>
              <div aria-live="polite">Tahmini toplam<b>{formatPrice(p.fiyat * amount)}</b></div>
            </div>
            {draft && !guest && <p role="status">Talebini kontrol edip gönderebilirsin.</p>}
            <textarea rows={2} maxLength={1000} disabled={props.busy} aria-label="Üreticiye not" placeholder="Üreticiye notun (isteğe bağlı)"
              value={note} onChange={e => setNote(e.target.value)} />
            <div className={styles.actions}>
              <button disabled={props.busy} className={styles.primary} onClick={async () => {
                if (guest) return login();
                if (await props.onDemand(p, amount, note.trim() || undefined)) setSent(true);
              }}><Send /> {props.busy ? "Gönderiliyor…" : guest ? "Giriş yap ve devam et" : "Talep gönder"}</button>
              {canChat && chat}
            </div>
            <p>Talep göndermek ücretsiz. Fiyat ve teslimatı üreticiyle netleştirirsin. Bu adımda ödeme alınmaz.</p>
          </div>
        ) : canChat && chat}
        {canRequest && <div className={styles.alerts}>
          <button onClick={() => setPrice(price === undefined ? String(Math.max(0.01, Math.round(p.fiyat * 90) / 100)) : undefined)}
            aria-expanded={price !== undefined}>
            <Bell /> {props.priceAlerts.has(p.id) ? "Fiyat alarmını düzenle" : "Fiyat düşünce bildir"}
          </button>
          {(!max || props.stockAlerts.has(p.id)) && <button onClick={() => guest ? login() : props.onStock(p)}>
            <Bell /> {props.stockAlerts.has(p.id) ? "Stok alarmını kaldır" : "Stok gelince bildir"}
          </button>}
          {price !== undefined && <form onSubmit={event => {
            event.preventDefault();
            if (guest) return login();
            props.onPrice(p, Number(price));
            setPrice(undefined);
          }}>
            <label>Hedef fiyat (₺)<input type="number" required min="0.01" step="0.01" value={price} onChange={e => setPrice(e.target.value)} /></label>
            <button className={styles.secondary}>{guest ? "Giriş yap" : "Kaydet"}</button>
          </form>}
        </div>}
      </div>
    </div>
  );
}
