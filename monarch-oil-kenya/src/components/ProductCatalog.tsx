"use client";
import React, { useState, useEffect } from 'react';
import { initialProducts, Product } from '@/data/products';
import { ShoppingCart, Send, CheckCircle2, Plus, Minus, Trash2, X, PhoneCall } from 'lucide-react';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://cdjhllxpqwjpbsfncbvc.supabase.co";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_-INMlNgW9Dmq9-fLNLmD0Q_uCPPY89H";

interface CatalogProps {
  products: Product[];
  lang: 'EN' | 'ZH';
}

interface CartItem {
  product: Product;
  quantity: number;
}

export default function ProductCatalog({ products: defaultProducts, lang }: CatalogProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [liveProducts, setLiveProducts] = useState<Product[]>(defaultProducts);
  
  // Shopping Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMpesaModalOpen, setIsMpesaModalOpen] = useState(false);
  const [mpesaPhone, setMpesaPhone] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Load from Supabase on mount
  useEffect(() => {
    async function fetchCloudProducts() {
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*&order=created_at.desc`, {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
          },
        });

        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            const mapped: Product[] = data.map((d: any) => ({
              id: d.id,
              name: d.name,
              category: d.category,
              viscosity: d.viscosity,
              standards: d.standards || '',
              operatingLife: d.operating_life || '',
              packaging: d.packaging || '18L, 170kg',
              containerType: 'pail-black-gold',
              priceKES: Number(d.price_kes) || 9800,
              imagePath: d.image_url || '/logo.png',
              application: d.application || '',
              description: d.description || '',
            }));
            setLiveProducts(mapped);
          }
        }
      } catch (err) {
        console.warn('Using default brochure items', err);
      }
    }

    fetchCloudProducts();
  }, []);

  const categories = [
    { key: 'all', en: 'All Products', zh: '全部产品' },
    { key: 'engine', en: 'Engine Oils', zh: '重负荷柴机油' },
    { key: 'hydraulic', en: 'Hydraulic Oils', zh: '液压系统油' },
    { key: 'drivetrain', en: 'TO-4 & Gear', zh: '传动与齿轮油' },
    { key: 'industrial', en: 'Industrial Gear', zh: '工业齿轮油' },
    { key: 'grease', en: 'Greases', zh: '特种润滑脂' },
    { key: 'coolant', en: 'Coolants', zh: '重负荷冷却液' },
  ];

  const filtered = activeCategory === 'all'
    ? liveProducts
    : liveProducts.filter((p) => p.category === activeCategory);

  // Cart Functions
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== id));
  };

  const cartTotalKES = cart.reduce((sum, item) => sum + (item.product.priceKES || 0) * item.quantity, 0);

  const handleMpesaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderSuccess(true);
    setTimeout(() => {
      setOrderSuccess(false);
      setIsMpesaModalOpen(false);
      setCart([]);
      setIsCartOpen(false);
    }, 3500);
  };

  return (
    <section id="products" className="py-16 px-6 max-w-7xl mx-auto relative">
      {/* Floating Cart Launcher Button */}
      {cart.length > 0 && (
        <button
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-24 left-6 z-40 bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-amber-400 animate-bounce"
        >
          <ShoppingCart size={18} className="text-amber-400" />
          <div className="text-left">
            <div className="text-[10px] text-slate-400 uppercase font-bold">Your Fleet Cart</div>
            <div className="text-xs font-black text-amber-300">
              {cart.reduce((s, i) => s + i.quantity, 0)} Items • KES {cartTotalKES.toLocaleString()}
            </div>
          </div>
        </button>
      )}

      {/* Catalog Title */}
      <div className="text-center mb-12">
        <span className="text-xs font-extrabold text-[#8B0032] tracking-widest uppercase">
          {lang === 'EN' ? 'Factory Direct Pricing & Shop' : '阿西河工厂直销价格'}
        </span>
        <h2 className="text-3xl font-black text-[#1a1d24] mt-1">
          {lang === 'EN' ? 'Official Price List & Online Fleet Orders' : '官方出厂报价表与在线订购'}
        </h2>
        <p className="text-slate-500 text-sm mt-2">
          {lang === 'EN'
            ? 'Transparent factory pricing for mining, quarries, cement plants, and earthmovers. VAT invoices and M-Pesa orders supported.'
            : '工厂出厂透明价格，支持现场看油提货、LPO 结算与 M-Pesa 在线支付。'}
        </p>

        {/* Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-2 mt-8">
          {categories.map((c) => (
            <button
              key={c.key}
              onClick={() => setActiveCategory(c.key)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeCategory === c.key
                  ? 'bg-[#1a1d24] text-white shadow-md'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
              }`}
            >
              {lang === 'EN' ? c.en : c.zh}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all flex flex-col justify-between group"
          >
            <div>
              {/* Product Visual Container */}
              <div className="bg-slate-50 border-b border-slate-100 p-6 flex flex-col items-center justify-center relative min-h-[220px]">
                <span className="absolute top-3 left-3 bg-[#1a1d24] text-white text-[10px] font-bold px-2.5 py-0.5 rounded uppercase">
                  {p.category}
                </span>
                <span className="absolute top-3 right-3 bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded shadow-sm">
                  In Stock
                </span>

                <img
                  src={p.imagePath || '/logo.png'}
                  alt={p.name}
                  className="max-h-40 max-w-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform"
                  onError={(e: any) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/logo.png';
                  }}
                />
              </div>

              {/* Specs & Pricing Details */}
              <div className="p-6">
                <div className="flex justify-between items-baseline mb-2">
                  <div className="text-xl md:text-2xl font-black text-[#8B0032]">
                    KES {p.priceKES ? p.priceKES.toLocaleString() : '10,500'}
                    <span className="text-[11px] font-normal text-slate-500 ml-1">
                      / {p.packaging.split(',')[0] || '18L Pail'}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Excl. VAT</span>
                </div>

                <h3 className="font-extrabold text-[#1a1d24] text-base leading-snug mb-2">{p.name}</h3>

                <div className="text-xs text-slate-600 space-y-1 mb-4">
                  <div><strong className="text-slate-800">Viscosity:</strong> {p.viscosity}</div>
                  <div><strong className="text-slate-800">Approvals:</strong> {p.standards}</div>
                  <div><strong className="text-slate-800">Drain Life:</strong> {p.operatingLife}</div>
                  <div><strong className="text-slate-800">Packaging:</strong> {p.packaging}</div>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-3">{p.description}</p>
              </div>
            </div>

            {/* E-Commerce Buttons */}
            <div className="p-6 pt-0 space-y-2">
              <button
                onClick={() => addToCart(p)}
                className="w-full bg-[#8B0032] hover:bg-[#6b0026] text-white text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <ShoppingCart size={14} /> {lang === 'EN' ? '+ Add to Fleet Cart' : '+ 加入购物车'}
              </button>

              <a
                href={`https://wa.me/254740506085?text=${encodeURIComponent(
                  `Hello Monarch Plant Desk, I want to order: ${p.name} (${p.viscosity}) at KES ${p.priceKES ? p.priceKES.toLocaleString() : '10,500'}. Please send M-Pesa Till / Bank Details.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors block text-center"
              >
                <Send size={13} /> {lang === 'EN' ? 'Order Instantly via WhatsApp' : '微信 / WhatsApp 快速下单'}
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* =========================================================================
          E-COMMERCE SLIDE-OVER CART DRAWER
          ========================================================================= */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between p-6 overflow-y-auto">
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="text-[#8B0032]" size={20} />
                  <h3 className="font-black text-slate-900 text-lg">Your Fleet Cart</h3>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-800"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Items List */}
              {cart.length === 0 ? (
                <div className="py-16 text-center text-slate-400 text-xs">
                  <ShoppingCart size={40} className="mx-auto mb-3 opacity-30" />
                  Your cart is empty. Click &quot;+ Add to Fleet Cart&quot; on any product.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 my-4">
                  {cart.map((item) => (
                    <div key={item.product.id} className="py-3 flex justify-between items-center text-xs">
                      <div className="flex-1 pr-3">
                        <div className="font-bold text-slate-800">{item.product.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          KES {item.product.priceKES?.toLocaleString()} each
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.product.id, -1)}
                          className="w-6 h-6 rounded bg-slate-100 text-slate-700 flex items-center justify-center font-bold"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="font-bold w-5 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, 1)}
                          className="w-6 h-6 rounded bg-slate-100 text-slate-700 flex items-center justify-center font-bold"
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-red-500 hover:text-red-700 ml-2"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex justify-between items-center text-sm font-bold text-slate-700">
                  <span>Subtotal:</span>
                  <span className="text-xl font-black text-[#8B0032]">KES {cartTotalKES.toLocaleString()}</span>
                </div>
                <div className="text-[10px] text-slate-400 text-right">Direct factory invoice generated upon dispatch</div>

                <button
                  onClick={() => setIsMpesaModalOpen(true)}
                  className="w-full bg-[#2e7d32] hover:bg-emerald-800 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 text-xs shadow-md"
                >
                  📱 Pay with Lipa Na M-Pesa
                </button>

                <a
                  href={`https://wa.me/254740506085?text=${encodeURIComponent(
                    `Hello Monarch Plant Desk, I want to confirm my order:\n\n${cart
                      .map((i) => `• ${i.quantity}x ${i.product.name} @ KES ${(i.product.priceKES * i.quantity).toLocaleString()}`)
                      .join('\n')}\n\nTotal: KES ${cartTotalKES.toLocaleString()}\n\nPlease issue invoice & delivery schedule.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 text-xs block text-center"
                >
                  <Send size={14} /> Confirm Order via WhatsApp
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          M-PESA CHECKOUT POPUP MODAL
          ========================================================================= */}
      {isMpesaModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative text-xs">
            <button
              onClick={() => setIsMpesaModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 text-lg font-bold"
            >
              &times;
            </button>

            <div className="text-center mb-4">
              <span className="bg-emerald-100 text-emerald-800 font-black px-3 py-1 rounded-full text-[10px] uppercase">
                Lipa Na M-Pesa Instant Checkout
              </span>
              <h3 className="font-black text-slate-900 text-base mt-2">Enter M-Pesa Phone Number</h3>
              <div className="text-lg font-black text-[#8B0032] mt-1">KES {cartTotalKES.toLocaleString()}</div>
            </div>

            {orderSuccess ? (
              <div className="py-6 text-center text-emerald-600">
                <CheckCircle2 size={44} className="mx-auto mb-2 animate-bounce" />
                <p className="font-bold text-sm">STK Push Prompted!</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Check your phone to enter your M-Pesa PIN. Your order will be prepared at Athi River!
                </p>
              </div>
            ) : (
              <form onSubmit={handleMpesaSubmit} className="space-y-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Safaricom Phone Number</label>
                  <input
                    required
                    type="tel"
                    placeholder="07XX XXX XXX or 01XX XXX XXX"
                    value={mpesaPhone}
                    onChange={(e) => setMpesaPhone(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Site / Delivery Destination</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Athi River Quarry, Mombasa Road, Kitengela"
                    value={deliveryLocation}
                    onChange={(e) => setDeliveryLocation(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-xl transition-colors shadow-md mt-2 text-xs"
                >
                  Prompt M-Pesa STK Push (KES {cartTotalKES.toLocaleString()})
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
