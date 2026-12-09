"use client";
import React, { useState, useEffect } from 'react';
import { initialProducts, Product, PackagingOption } from '@/data/products';
import { ShoppingCart, Send, CheckCircle2, Plus, Minus, Trash2, X, PhoneCall } from 'lucide-react';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://cdjhllxpqwjpbsfncbvc.supabase.co";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_-INMlNgW9Dmq9-fLNLmD0Q_uCPPY89H";

interface CatalogProps {
  products?: Product[];
  lang: 'EN' | 'ZH';
}

interface CartItem {
  productId: string;
  name: string;
  selectedSize: string;
  unitPrice: number;
  quantity: number;
}

export default function ProductCatalog({ lang }: CatalogProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  
  // Dynamic live products state (starts with brochure fallback, immediately overrides with Supabase)
  const [liveProducts, setLiveProducts] = useState<Product[]>(initialProducts);
  
  // Track selected packaging option per product
  const [selectedVariants, setSelectedVariants] = useState<Record<string, PackagingOption>>({});

  // Cart & Order State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    phone: string;
    location: string;
    items: CartItem[];
    total: number;
  } | null>(null);

  const [checkoutForm, setCheckoutForm] = useState({
    name: '',
    phone: '',
    location: '',
  });

  // Fetch live products from Supabase Cloud on mount
  useEffect(() => {
    async function loadLiveCatalog() {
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
            const mapped: Product[] = data.map((d: any) => {
              let opts: PackagingOption[] = [];
              if (d.options) {
                try {
                  opts = typeof d.options === 'string' ? JSON.parse(d.options) : d.options;
                } catch (e) {}
              }
              if (!opts || opts.length === 0) {
                opts = [
                  { size: d.packaging || '18L Pail', priceKES: Number(d.price_kes) || 9000 }
                ];
              }

              return {
                id: d.id,
                name: d.name,
                category: d.category,
                model: d.viscosity || '',
                viscosity: d.viscosity || '',
                standards: d.standards || '',
                application: d.application || '',
                description: d.description || '',
                imagePath: d.image_url || '/logo.png',
                options: opts,
              };
            });

            setLiveProducts(mapped);
            return;
          }
        }
      } catch (err) {
        console.warn('Using local fallback catalog', err);
      }

      // Local storage fallback
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('monarch_live_products');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setLiveProducts(parsed);
            }
          } catch (e) {}
        }
      }
    }

    loadLiveCatalog();
  }, []);

  // Update selected packaging default when products load
  useEffect(() => {
    setSelectedVariants((prev) => {
      const next = { ...prev };
      liveProducts.forEach((p) => {
        if (!next[p.id] && p.options && p.options.length > 0) {
          next[p.id] = p.options[0];
        }
      });
      return next;
    });
  }, [liveProducts]);

  const categories = [
    { key: 'all', en: 'All Products', zh: '全部价格表产品' },
    { key: 'hydraulic', en: 'Hydraulic Oils (HM 68# / 46#)', zh: '抗磨液压油' },
    { key: 'engine', en: 'Diesel Engine Oils (CI-4)', zh: '柴机油' },
    { key: 'drivetrain', en: 'Gear & Transmission', zh: '齿轮油与传动油' },
    { key: 'industrial', en: 'Industrial Gear (L-CKD)', zh: '工业齿轮油' },
    { key: 'grease', en: 'Greases (Lithium & HT)', zh: '特种高温与极压润滑脂' },
    { key: 'specialty', en: 'Specialty Fluids', zh: '空压机油与特种油品' },
  ];

  const filtered = activeCategory === 'all'
    ? liveProducts
    : liveProducts.filter((p) => p.category === activeCategory);

  const handleSelectVariant = (productId: string, opt: PackagingOption) => {
    setSelectedVariants((prev) => ({ ...prev, [productId]: opt }));
  };

  const handleAddToCart = (product: Product) => {
    const variant = selectedVariants[product.id] || (product.options && product.options[0]) || { size: 'Standard', priceKES: 9000 };
    const cartKey = `${product.id}-${variant.size}`;

    setCart((prev) => {
      const existing = prev.find((item) => `${item.productId}-${item.selectedSize}` === cartKey);
      if (existing) {
        return prev.map((item) =>
          `${item.productId}-${item.selectedSize}` === cartKey
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          selectedSize: variant.size,
          unitPrice: variant.priceKES,
          quantity: 1,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (`${item.productId}-${item.selectedSize}` === cartKey) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => `${item.productId}-${item.selectedSize}` !== cartKey));
  };

  const cartTotalKES = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutForm.phone) return;

    const orderNum = 'MON-' + Math.floor(1000 + Math.random() * 9000);
    setConfirmedOrder({
      orderId: orderNum,
      phone: checkoutForm.phone,
      location: checkoutForm.location || 'Athi River / Nairobi',
      items: [...cart],
      total: cartTotalKES,
    });
    setIsCheckoutOpen(false);
    setCart([]);
  };

  return (
    <section id="products" className="py-16 px-6 max-w-7xl mx-auto relative font-sans">
      {/* Floating Cart Button */}
      {cart.length > 0 && !isCartOpen && (
        <button
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-24 left-6 z-40 bg-[#8B0032] hover:bg-[#6b0026] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-amber-400 animate-bounce transition-transform"
        >
          <ShoppingCart size={20} className="text-amber-300" />
          <div className="text-left">
            <div className="text-[10px] text-amber-200 uppercase font-black">Fleet Cart Ready</div>
            <div className="text-xs font-black text-white">
              {cart.reduce((s, i) => s + i.quantity, 0)} Items • KSH {cartTotalKES.toLocaleString()}
            </div>
          </div>
        </button>
      )}

      {/* Header */}
      <div className="text-center mb-12">
        <span className="text-xs font-extrabold text-[#8B0032] tracking-widest uppercase">
          {lang === 'EN' ? 'Official Factory Price List' : '官方出厂价格表'}
        </span>
        <h2 className="text-3xl md:text-4xl font-black text-[#1a1d24] mt-1">
          {lang === 'EN' ? 'Transparent Packaging & Unit Pricing' : '标准规格包装与出厂单价'}
        </h2>
        <p className="text-slate-500 text-sm mt-2 max-w-2xl mx-auto">
          {lang === 'EN'
            ? 'Factory-direct wholesale pricing from our Athi River Blending & Production Plant (Near Toptank Greyland, off Mombasa Road). Choose your packaging size below.'
            : '阿西河工厂直销出厂价（靠近 Toptank Greyland）。点击下方规格按钮可即时查看各包装价格。'}
        </p>

        {/* Categories */}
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

      {/* Product Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((p) => {
          const currentVariant = selectedVariants[p.id] || (p.options && p.options[0]) || { size: '18L Pail', priceKES: 9000 };

          return (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="bg-slate-50 border-b border-slate-100 p-5 flex flex-col items-center justify-center relative min-h-[190px]">
                  <span className="absolute top-3 left-3 bg-[#1a1d24] text-white text-[10px] font-bold px-2.5 py-0.5 rounded uppercase">
                    {p.category}
                  </span>
                  <span className="absolute top-3 right-3 bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded shadow-sm">
                    {currentVariant.size}
                  </span>

                  <img
                    src={p.imagePath || '/logo.png'}
                    alt={p.name}
                    className="max-h-36 max-w-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform"
                    onError={(e: any) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/logo.png';
                    }}
                  />
                </div>

                <div className="p-6">
                  {/* Dynamic Price Display */}
                  <div className="flex justify-between items-baseline mb-2">
                    <div className="text-2xl font-black text-[#8B0032]">
                      KSH {currentVariant.priceKES.toLocaleString()}
                    </div>
                    <span className="text-[11px] font-bold text-slate-500 uppercase">
                      / {currentVariant.size}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-[#1a1d24] text-base leading-snug mb-3">{p.name}</h3>

                  {/* Packaging Options Selector Buttons */}
                  <div className="mb-4">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
                      Select Packaging Size:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {p.options && p.options.map((opt) => {
                        const isSelected = currentVariant.size === opt.size;
                        return (
                          <button
                            key={opt.size}
                            onClick={() => handleSelectVariant(p.id, opt)}
                            className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border transition-all ${
                              isSelected
                                ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-sm'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {opt.size}: <span className="font-mono">KSH {opt.priceKES.toLocaleString()}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1 mb-3">
                    <div><strong className="text-slate-800">Grade / Model:</strong> {p.model || p.viscosity}</div>
                    <div><strong className="text-slate-800">Specification:</strong> {p.standards}</div>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-3">{p.description}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-6 pt-0 space-y-2">
                <button
                  onClick={() => handleAddToCart(p)}
                  className="w-full bg-[#8B0032] hover:bg-[#6b0026] text-white text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <ShoppingCart size={15} /> Add {currentVariant.size} (KSH {currentVariant.priceKES.toLocaleString()})
                </button>

                <a
                  href={`https://wa.me/254740506085?text=${encodeURIComponent(
                    `Hello Monarch Plant Desk (Athi River), I want to order: ${p.name} (${currentVariant.size} @ KSH ${currentVariant.priceKES.toLocaleString()}). Please confirm delivery & dispatch.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors block text-center"
                >
                  <Send size={13} /> Order via WhatsApp (+254 740 506 085)
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between p-6 overflow-y-auto">
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="text-[#8B0032]" size={20} />
                  <h3 className="font-black text-slate-900 text-lg">Your Fleet Order</h3>
                </div>
                <button onClick={() => setIsCartOpen(false)} className="text-slate-400 hover:text-slate-800">
                  <X size={20} />
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="py-16 text-center text-slate-400 text-xs">
                  <ShoppingCart size={40} className="mx-auto mb-3 opacity-30" />
                  Your cart is empty. Click &quot;Add&quot; on any product above.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 my-4">
                  {cart.map((item) => {
                    const cartKey = `${item.productId}-${item.selectedSize}`;
                    return (
                      <div key={cartKey} className="py-3 flex justify-between items-center text-xs">
                        <div className="flex-1 pr-3">
                          <div className="font-bold text-slate-800">{item.name}</div>
                          <div className="text-[11px] text-slate-500">{item.selectedSize}</div>
                          <div className="text-[11px] text-[#8B0032] font-black mt-0.5">
                            KSH {item.unitPrice.toLocaleString()} x {item.quantity} = KSH {(item.unitPrice * item.quantity).toLocaleString()}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(cartKey, -1)}
                            className="w-6 h-6 rounded bg-slate-100 text-slate-700 flex items-center justify-center font-bold"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="font-bold w-5 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(cartKey, 1)}
                            className="w-6 h-6 rounded bg-slate-100 text-slate-700 flex items-center justify-center font-bold"
                          >
                            <Plus size={12} />
                          </button>
                          <button onClick={() => removeFromCart(cartKey)} className="text-red-500 hover:text-red-700 ml-1">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex justify-between items-center text-sm font-bold text-slate-700">
                  <span>Total Order:</span>
                  <span className="text-2xl font-black text-[#8B0032]">KSH {cartTotalKES.toLocaleString()}</span>
                </div>

                <button
                  onClick={() => setIsCheckoutOpen(true)}
                  className="w-full bg-[#2e7d32] hover:bg-emerald-800 text-white font-black py-3.5 rounded-xl flex items-center justify-center gap-2 text-xs shadow-md"
                >
                  Proceed to Order Placement &amp; Delivery
                </button>

                <a
                  href={`https://wa.me/254740506085?text=${encodeURIComponent(
                    `Hello Monarch Plant Desk (Athi River), I want to place an order:\n\n${cart
                      .map((i) => `• ${i.quantity}x ${i.name} [${i.selectedSize}] @ KSH ${(i.unitPrice * i.quantity).toLocaleString()}`)
                      .join('\n')}\n\nTotal Order Value: KSH ${cartTotalKES.toLocaleString()}\n\nPlease issue invoice & dispatch schedule.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 text-xs block text-center"
                >
                  <Send size={14} /> Send Order Slip to Factory WhatsApp
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative text-xs">
            <button
              onClick={() => setIsCheckoutOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 text-lg font-bold"
            >
              &times;
            </button>

            <div className="text-center mb-4">
              <span className="bg-emerald-100 text-emerald-800 font-black px-3 py-1 rounded-full text-[10px] uppercase">
                Athi River Plant Procurement
              </span>
              <h3 className="font-black text-slate-900 text-lg mt-2">Delivery Details</h3>
              <div className="text-xl font-black text-[#8B0032] mt-1">Total: KSH {cartTotalKES.toLocaleString()}</div>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Company / Customer Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Athi River Quarries / Contact Name"
                  value={checkoutForm.name}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, name: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Safaricom Phone Number (for order confirmation)</label>
                <input
                  required
                  type="tel"
                  placeholder="07XX XXX XXX or 01XX XXX XXX"
                  value={checkoutForm.phone}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, phone: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Site / Delivery Destination</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Kitengela Quarry, Lukenya, Mombasa Road"
                  value={checkoutForm.location}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, location: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#8B0032] hover:bg-[#6b0026] text-white font-black py-3.5 rounded-xl transition-colors shadow-md mt-2 text-xs"
              >
                Confirm Order &amp; Generate Dispatch Receipt
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Slip */}
      {confirmedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative text-xs font-sans">
            <button
              onClick={() => setConfirmedOrder(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 text-lg font-bold"
            >
              &times;
            </button>

            <div className="text-center pb-4 border-b border-slate-100">
              <CheckCircle2 size={44} className="mx-auto text-emerald-600 mb-2" />
              <div className="text-emerald-700 font-black text-sm uppercase">Order Successfully Placed!</div>
              <div className="text-slate-500 font-mono text-xs mt-0.5">Reference: <strong>{confirmedOrder.orderId}</strong></div>
              <div className="text-2xl font-black text-[#8B0032] mt-2">
                Total Due: KSH {confirmedOrder.total.toLocaleString()}
              </div>
            </div>

            {/* M-Pesa Instructions */}
            <div className="my-4 p-4 bg-emerald-50 rounded-xl border border-emerald-200">
              <div className="font-black text-emerald-900 text-xs mb-2">
                📱 Safaricom Lipa Na M-Pesa Instructions:
              </div>
              <ol className="list-decimal list-inside space-y-1 text-emerald-800 text-[11px]">
                <li>Go to M-Pesa &rarr; <strong>Lipa Na M-Pesa</strong> &rarr; <strong>Buy Goods &amp; Services</strong></li>
                <li>Enter Till Number: <strong>Contact Sales Desk (+254 142 521 446)</strong></li>
                <li>Enter Amount: <strong>KSH {confirmedOrder.total.toLocaleString()}</strong></li>
                <li>Enter PIN and press OK</li>
              </ol>
            </div>

            {/* Order Items */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 max-h-40 overflow-y-auto mb-4">
              <div className="font-bold text-slate-700 mb-1 text-[11px]">Items to be dispatched from Athi River:</div>
              {confirmedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between py-1 border-b border-slate-200/50 text-[11px]">
                  <span>{item.quantity}x {item.name} ({item.selectedSize})</span>
                  <span className="font-bold">KSH {(item.unitPrice * item.quantity).toLocaleString()}</span>
                </div>
              ))}
              <div className="mt-2 text-[10px] text-slate-500">
                Destination: <strong>{confirmedOrder.location}</strong> | Contact: <strong>{confirmedOrder.phone}</strong>
              </div>
            </div>

            {/* WhatsApp Dispatch Button */}
            <div className="space-y-2">
              <a
                href={`https://wa.me/254740506085?text=${encodeURIComponent(
                  `*NEW MONARCH FLEET ORDER (${confirmedOrder.orderId})*\n\n` +
                  `*Customer Contact:* ${confirmedOrder.phone}\n` +
                  `*Delivery Destination:* ${confirmedOrder.location}\n\n` +
                  `*Order Items:*\n` +
                  confirmedOrder.items.map((i) => `• ${i.quantity}x ${i.name} [${i.selectedSize}] (KSH ${(i.unitPrice * i.quantity).toLocaleString()})`).join('\n') +
                  `\n\n*TOTAL AMOUNT:* KSH ${confirmedOrder.total.toLocaleString()}\n\nPlease confirm order receipt & dispatch.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md text-xs block text-center"
              >
                <Send size={15} /> Send Order Slip to Factory WhatsApp (+254 740 506 085)
              </a>

              <a
                href="tel:+254142521446"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors text-xs block text-center"
              >
                <PhoneCall size={14} className="text-amber-400" /> Call Dispatch Desk (+254 142 521 446)
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
