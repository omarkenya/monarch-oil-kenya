"use client";
import React, { useState, useEffect } from 'react';
import { initialProducts, Product } from '@/data/products';
import { ArrowRight, Phone, Factory, ShieldCheck, Sparkles, CheckCircle2, Droplets, RefreshCw } from 'lucide-react';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://cdjhllxpqwjpbsfncbvc.supabase.co";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_-INMlNgW9Dmq9-fLNLmD0Q_uCPPY89H";

interface HeroProps {
  lang: 'EN' | 'ZH';
}

// Helper: Randomly select 4 items from an array
function pickRandomFour(items: Product[]): Product[] {
  if (!items || items.length === 0) return [];
  if (items.length <= 4) return items;
  const shuffled = [...items].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, 4);
}

export default function Hero({ lang }: HeroProps) {
  // Start with first 4 products to guarantee instant SSR render
  const [randomProducts, setRandomProducts] = useState<Product[]>(() => initialProducts.slice(0, 4));
  const [allProducts, setAllProducts] = useState<Product[]>(initialProducts);
  const [isShuffling, setIsShuffling] = useState(false);

  // Fetch live products from Supabase and pick 4 random items
  useEffect(() => {
    async function loadLiveHeroProducts() {
      let catalog: Product[] = initialProducts;

      // 1. Try Supabase cloud database
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*`, {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
          },
        });

        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            catalog = data.map((d: any) => ({
              id: d.id,
              name: d.name,
              category: d.category,
              viscosity: d.viscosity,
              standards: d.standards || '',
              operatingLife: d.operating_life || '',
              packaging: d.packaging || '18L, 170kg',
              containerType: 'pail-black-gold',
              imagePath: d.image_url || '/logo.png',
              application: d.application || '',
              description: d.description || '',
            }));
          }
        }
      } catch (err) {
        // Fallback to local storage
        if (typeof window !== 'undefined') {
          const saved = localStorage.getItem('monarch_live_products');
          if (saved) {
            try {
              const parsed = JSON.parse(saved);
              if (Array.isArray(parsed) && parsed.length > 0) {
                catalog = parsed;
              }
            } catch (e) {}
          }
        }
      }

      setAllProducts(catalog);
      setRandomProducts(pickRandomFour(catalog));
    }

    loadLiveHeroProducts();
  }, []);

  // Quick refresh button for users to roll 4 more random products
  const handleShuffle = () => {
    setIsShuffling(true);
    setRandomProducts(pickRandomFour(allProducts));
    setTimeout(() => setIsShuffling(false), 400);
  };

  return (
    <section className="relative overflow-hidden bg-[#070a13] text-white pt-24 pb-24 px-6">
      {/* =========================================================================
          BACKGROUND: MACRO PHOTOGRAPHY OF GOLDEN VISCOUS OIL IN MOTION
          ========================================================================= */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 scale-105 filter brightness-105 contrast-125"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=1920&q=85')`,
          }}
        />

        <div className="oil-shimmer-layer" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070a13]/95 via-[#070a13]/75 to-[#070a13]/95" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070a13] via-transparent to-[#070a13]/80" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto text-center">
        {/* Factory Production Badge */}
        <div className="inline-flex items-center gap-2.5 bg-gradient-to-r from-amber-500/20 via-[#8B0032]/40 to-amber-500/20 border border-amber-400/50 text-amber-300 text-xs font-black px-5 py-2 rounded-full mb-6 tracking-widest uppercase shadow-2xl backdrop-blur-md">
          <Factory size={15} className="text-amber-400 animate-pulse" />
          {lang === 'EN'
            ? 'DIRECT FACTORY BLENDING & PRODUCTION PLANT • ATHI RIVER, KENYA'
            : '阿西河润滑油生产调配工厂 • 厂家直供'}
        </div>

        {/* Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-[1.1] tracking-tight mb-6">
          {lang === 'EN' ? (
            <>
              We Don&apos;t Just Stock.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-100 to-amber-400 drop-shadow-sm">
                We Engineer, Blend &amp; Produce.
              </span>
            </>
          ) : (
            <>
              源头工厂调配生产<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-100 to-amber-400 drop-shadow-sm">
                服务肯尼亚矿山与重载工程机械
              </span>
            </>
          )}
        </h1>

        <p className="text-sm md:text-lg text-slate-300 max-w-3xl mx-auto mb-10 font-normal leading-relaxed">
          {lang === 'EN'
            ? 'Monarch Lubricating Oil Trading Company Limited manufactures, tests, and packs high-performance lubricants directly in Athi River, Machakos County. Supplying certified CJ-4/CK-4 engine oils, NAS 8 hydraulic fluids, and 320°C extreme-pressure greases.'
            : 'Monarch 肯尼亚阿西河生产调配基地直供：卡特彼勒、沃尔沃、康明斯官方认证高碱值柴机油、NAS 8级超洁净高压液压油、TO-4传动油及320°C耐高温极压润滑脂。无中间商零售加价，支持车队现场看油与工厂直发。'}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-center items-center gap-4 mb-16">
          <a
            href="https://wa.me/254740506085?text=Hello%20Monarch%20Plant%20Desk,%20I%20want%20to%20inquire%20about%20direct%20factory%20fleet%20supply."
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#8B0032] hover:bg-[#6b0026] text-white font-black px-8 py-4 rounded-xl flex items-center gap-2.5 transition-all shadow-2xl hover:shadow-[#8B0032]/50 hover:-translate-y-1 border border-amber-400/30 text-sm tracking-wide"
          >
            {lang === 'EN' ? 'WhatsApp Factory Desk' : '联系工厂销售'} <ArrowRight size={18} />
          </a>
          <a
            href="tel:+254142521446"
            className="bg-white/10 hover:bg-white/20 text-white font-bold px-8 py-4 rounded-xl flex items-center gap-2.5 transition-all border border-white/20 text-sm backdrop-blur-md hover:-translate-y-1"
          >
            <Phone size={17} className="text-amber-400" /> +254 142 521 446
          </a>
        </div>

        {/* =========================================================================
            FLAGSHIP HERO PRODUCTS (DYNAMICALLY SELECTED 4 RANDOM PRODUCTS FROM DATABASE)
            ========================================================================= */}
        <div className="border-t border-slate-800/80 pt-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-2">
              <Sparkles size={16} className="text-amber-400 animate-spin" />
              <span>{lang === 'EN' ? 'Featured Factory Product Lines (Random 4)' : '核心生产系列 (随机精选 4 款)'}</span>
            </div>

            <button
              onClick={handleShuffle}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 bg-slate-900/80 hover:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
              title="Shuffle 4 other products"
            >
              <RefreshCw size={13} className={isShuffling ? 'animate-spin text-amber-400' : ''} />
              {lang === 'EN' ? 'Shuffle Products' : '换一批产品'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            {randomProducts.map((p) => (
              <div
                key={p.id}
                className="group relative bg-gradient-to-b from-slate-900/95 via-slate-900/90 to-[#0c0f1a]/95 border border-slate-800 hover:border-amber-400/60 rounded-2xl p-5 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.8)] flex flex-col justify-between"
              >
                <div>
                  {/* Category Badge & Verification */}
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider bg-[#8B0032] text-white shadow-sm">
                      {p.category}
                    </span>
                    <ShieldCheck size={18} className="text-amber-400" />
                  </div>

                  {/* Real Product Image Stage */}
                  <div className="relative w-full h-44 bg-gradient-to-b from-slate-950 to-slate-900/80 rounded-xl flex items-center justify-center p-3 mb-4 border border-slate-800/90 overflow-hidden shadow-inner group-hover:border-slate-700">
                    <img
                      src={p.imagePath || '/logo.png'}
                      alt={p.name}
                      className="relative z-10 h-36 w-auto max-w-full object-contain filter drop-shadow-[0_12px_18px_rgba(0,0,0,0.7)] group-hover:scale-105 transition-transform duration-300"
                      onError={(e: any) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/logo.png';
                      }}
                    />

                    {/* Packaging Badge */}
                    <span className="absolute bottom-2 right-2 z-10 bg-black/70 backdrop-blur-sm text-[9px] font-mono text-slate-300 px-2 py-0.5 rounded border border-white/10">
                      {p.packaging || '18L / 170kg'}
                    </span>
                  </div>

                  {/* Product Details */}
                  <h3 className="font-black text-white text-base leading-snug group-hover:text-amber-300 transition-colors line-clamp-2">
                    {p.name}
                  </h3>
                  <div className="text-amber-400 font-mono text-xs font-black mt-1">{p.viscosity}</div>
                  <div className="text-[11px] text-slate-400 mt-1 leading-snug line-clamp-2">{p.standards || 'Factory OEM Specification'}</div>
                  
                  {p.operatingLife && (
                    <div className="text-[10px] text-emerald-400 font-bold mt-2 flex items-center gap-1">
                      <CheckCircle2 size={12} /> {p.operatingLife}
                    </div>
                  )}
                </div>

                {/* Direct Factory Inquiry Button */}
                <a
                  href={`https://wa.me/254740506085?text=${encodeURIComponent(
                    `Hello Monarch Plant Desk, I am inquiring about direct factory pricing for ${p.name} (${p.viscosity}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 w-full bg-slate-800/90 hover:bg-[#8B0032] text-slate-200 hover:text-white text-xs font-bold py-2.5 rounded-xl text-center transition-all border border-slate-700/80 hover:border-amber-400/40 flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Droplets size={13} className="text-amber-400" />
                  Inquire Factory Price &rarr;
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .oil-shimmer-layer {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 50% 20%, rgba(245, 158, 11, 0.15) 0%, transparent 60%),
                      radial-gradient(circle at 80% 60%, rgba(139, 0, 50, 0.2) 0%, transparent 50%),
                      radial-gradient(circle at 20% 70%, rgba(217, 119, 6, 0.12) 0%, transparent 50%);
          animation: pulseShimmer 12s ease-in-out infinite alternate;
        }
        @keyframes pulseShimmer {
          0% { transform: scale(1) translateY(0); opacity: 0.7; }
          100% { transform: scale(1.08) translateY(-20px); opacity: 1; }
        }
      `}</style>
    </section>
  );
}
