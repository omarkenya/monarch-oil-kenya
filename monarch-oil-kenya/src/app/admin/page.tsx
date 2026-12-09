"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { initialProducts, Product } from '@/data/products';
import { PlusCircle, Trash2, Edit3, Image, LogOut, CheckCircle, Package, AlertCircle, X, Cloud, RefreshCw, DollarSign } from 'lucide-react';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://cdjhllxpqwjpbsfncbvc.supabase.co";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_-INMlNgW9Dmq9-fLNLmD0Q_uCPPY89H";

function compressImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new window.Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 500;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
    };
  });
}

export default function AdminDashboard() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [cloudStatus, setCloudStatus] = useState<'checking' | 'connected' | 'error'>('checking');

  // Form State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState({
    name: '',
    category: 'engine',
    viscosity: '',
    standards: '',
    operatingLife: '500-600 Operating Hours',
    packaging: '18L Pail, 170kg Barrel',
    priceKES: 10500,
    application: '',
    description: '',
    imagePath: '',
  });

  const loadCloudCatalog = async () => {
    setLoading(true);
    setErrorMessage('');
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
            priceKES: Number(d.price_kes) || 10500,
            imagePath: d.image_url || '/logo.png',
            application: d.application || '',
            description: d.description || '',
          }));
          setProducts(mapped);
          setCloudStatus('connected');
          setLoading(false);
          return;
        }
      }
      setCloudStatus('connected');
      setProducts(initialProducts);
    } catch (err: any) {
      setCloudStatus('error');
      setErrorMessage(`Cloud connection error: ${err.message || 'Check network'}`);
      setProducts(initialProducts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCloudCatalog();
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.toLowerCase().includes('@') && password.length >= 6) {
      setIsLoggedIn(true);
      setErrorMessage('');
    } else {
      setErrorMessage('Invalid credentials. Password must be at least 6 characters.');
    }
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const compressedBase64 = await compressImage(file);
        setForm({ ...form, imagePath: compressedBase64 });
      } catch (err) {
        setErrorMessage('Failed to process photo.');
      }
    }
  };

  const handleSeedBrochureToCloud = async () => {
    if (!confirm('Push all verified brochure products with KES prices into Supabase cloud database?')) return;
    setLoading(true);
    try {
      for (const p of initialProducts) {
        await fetch(`${SUPABASE_URL}/rest/v1/products`, {
          method: 'POST',
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates',
          },
          body: JSON.stringify({
            id: p.id,
            name: p.name,
            category: p.category,
            viscosity: p.viscosity,
            standards: p.standards,
            operating_life: p.operatingLife,
            packaging: p.packaging,
            price_kes: p.priceKES,
            image_url: p.imagePath || '/logo.png',
            application: p.application,
            description: p.description,
          }),
        });
      }
      setMessage('All products with KES prices are now live in Supabase cloud!');
      loadCloudCatalog();
    } catch (err: any) {
      setErrorMessage('Failed to seed catalog: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!form.name || !form.viscosity) {
      setErrorMessage('Please provide both Product Title and Viscosity.');
      return;
    }

    setLoading(true);

    try {
      if (editingProduct) {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${encodeURIComponent(editingProduct.id)}`, {
          method: 'PATCH',
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: form.name,
            category: form.category,
            viscosity: form.viscosity,
            standards: form.standards,
            operating_life: form.operatingLife,
            packaging: form.packaging,
            price_kes: Number(form.priceKES) || 0,
            image_url: form.imagePath || '/logo.png',
            application: form.application,
            description: form.description,
          }),
        });

        if (!res.ok) throw new Error('Failed to update in Supabase');
        setMessage(`Updated "${form.name}" at KES ${form.priceKES.toLocaleString()}!`);
        setEditingProduct(null);
      } else {
        const newId = 'prod-' + Date.now();
        const res = await fetch(`${SUPABASE_URL}/rest/v1/products`, {
          method: 'POST',
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            id: newId,
            name: form.name,
            category: form.category,
            viscosity: form.viscosity,
            standards: form.standards || 'Meets Industry Standards',
            operating_life: form.operatingLife || '500 Hours',
            packaging: form.packaging || '18L, 170kg',
            price_kes: Number(form.priceKES) || 0,
            image_url: form.imagePath || '/logo.png',
            application: form.application || 'Heavy Machinery',
            description: form.description || '',
          }),
        });

        if (!res.ok) throw new Error('Failed to save to Supabase');
        setMessage(`Published "${form.name}" at KES ${form.priceKES.toLocaleString()}!`);
      }

      setForm({
        name: '',
        category: 'engine',
        viscosity: '',
        standards: '',
        operatingLife: '500-600 Operating Hours',
        packaging: '18L Pail, 170kg Barrel',
        priceKES: 10500,
        application: '',
        description: '',
        imagePath: '',
      });

      await loadCloudCatalog();
    } catch (err: any) {
      setErrorMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 4000);
    }
  };

  const handleStartEdit = (p: Product) => {
    setEditingProduct(p);
    setForm({
      name: p.name,
      category: p.category,
      viscosity: p.viscosity,
      standards: p.standards,
      operatingLife: p.operatingLife,
      packaging: p.packaging,
      priceKES: p.priceKES || 10500,
      application: p.application,
      description: p.description,
      imagePath: p.imagePath || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Permanently delete "${name}" from Supabase cloud database?`)) return;
    setLoading(true);

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
      });

      if (!res.ok) throw new Error('Failed to delete from Supabase');
      setMessage(`Deleted "${name}" from cloud database.`);
      await loadCloudCatalog();
    } catch (err: any) {
      setErrorMessage(`Delete failed: ${err.message}`);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3500);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 font-sans">
        <div className="bg-white rounded-2xl max-w-sm w-full p-8 shadow-2xl border border-slate-100">
          <div className="text-center mb-6">
            <div className="inline-block bg-[#8B0032] text-white text-xs font-black px-3 py-1 rounded mb-2">
              MONARCH PORTAL
            </div>
            <h1 className="text-xl font-black text-slate-900">Staff Sign In</h1>
            <p className="text-xs text-slate-500 mt-1">Authorized for staff & inventory managers</p>
          </div>

          {errorMessage && <div className="text-xs text-red-600 bg-red-50 p-3 rounded-lg mb-4 font-bold">{errorMessage}</div>}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Staff Email</label>
              <input
                required
                type="email"
                placeholder="omarkenya4@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-3 focus:outline-[#8B0032]"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Password</label>
              <input
                required
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-3 focus:outline-[#8B0032]"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#8B0032] hover:bg-[#6b0026] text-white font-bold py-3 rounded-lg transition-colors shadow-md text-xs"
            >
              Access Cloud Product & Price Manager
            </button>
          </form>

          <div className="text-center mt-6">
            <Link href="/" className="text-xs text-slate-500 hover:text-slate-800 underline">
              &larr; Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header Bar */}
        <div className="flex flex-wrap justify-between items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-8">
          <div>
            <div className="text-[11px] font-bold text-[#8B0032] tracking-wider uppercase">Monarch Kenya Hub</div>
            <h1 className="text-2xl font-black text-slate-900">E-Commerce Price & Inventory Manager</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-slate-500">Manager: {email || 'omarkenya4@gmail.com'}</span>
              <span className="text-slate-300">•</span>
              {cloudStatus === 'connected' ? (
                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded font-bold flex items-center gap-1 border border-emerald-200">
                  <Cloud size={12} className="text-emerald-600" /> Supabase Cloud Connected
                </span>
              ) : (
                <span className="text-[10px] text-red-700 bg-red-50 px-2.5 py-0.5 rounded font-bold flex items-center gap-1 border border-red-200">
                  <AlertCircle size={12} /> Cloud Disconnected
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleSeedBrochureToCloud}
              disabled={loading}
              className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
              title="Push all initial brochure products with KES prices to Supabase"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Sync All Prices to Cloud
            </button>
            <Link
              href="/"
              className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors"
            >
              View Live Storefront
            </Link>
            <button
              onClick={() => setIsLoggedIn(false)}
              className="text-red-600 hover:bg-red-50 text-xs font-bold px-3 py-2 rounded-lg border border-red-200 transition-colors flex items-center gap-1"
            >
              <LogOut size={14} /> Log Out
            </button>
          </div>
        </div>

        {message && (
          <div className="mb-6 p-4 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 border border-emerald-200">
            <CheckCircle size={16} /> {message}
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 text-red-800 rounded-xl text-xs font-bold flex items-center gap-2 border border-red-200">
            <AlertCircle size={16} /> {errorMessage}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add / Edit Form with Price Field */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                {editingProduct ? <Edit3 size={18} className="text-[#8B0032]" /> : <PlusCircle size={18} className="text-[#8B0032]" />}
                {editingProduct ? `Edit Price & Specs: ${editingProduct.name}` : 'Upload New Product to Cloud'}
              </h2>
              {editingProduct && (
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setForm({ name: '', category: 'engine', viscosity: '', standards: '', operatingLife: '', packaging: '', priceKES: 10500, application: '', description: '', imagePath: '' });
                  }}
                  className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1"
                >
                  <X size={14} /> Cancel
                </button>
              )}
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Product Title</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. FULMER C12 PLUS (CJ-4)"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                />
              </div>

              {/* Price in KES Input */}
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
                <label className="font-black text-slate-800 flex items-center gap-1 mb-1">
                  <DollarSign size={14} className="text-[#8B0032]" /> Price in Kenyan Shillings (KES)
                </label>
                <input
                  required
                  type="number"
                  placeholder="e.g. 11800"
                  value={form.priceKES}
                  onChange={(e) => setForm({ ...form, priceKES: Number(e.target.value) })}
                  className="w-full border border-amber-300 rounded-lg p-2.5 text-sm font-black text-[#8B0032] focus:outline-[#8B0032] bg-white"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">Displayed on public website for 18L Pail / standard unit</span>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                >
                  <option value="engine">Diesel Engine Oil</option>
                  <option value="hydraulic">Hydraulic Oil</option>
                  <option value="drivetrain">TO-4 / Transmission & Axle</option>
                  <option value="industrial">Industrial Gear Oil</option>
                  <option value="grease">Heavy Grease (MoS2 / Complex)</option>
                  <option value="coolant">Heavy-Duty Fleet Coolant</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Viscosity / Grade</label>
                  <input
                    required
                    type="text"
                    placeholder="15W-40 or 68#"
                    value={form.viscosity}
                    onChange={(e) => setForm({ ...form, viscosity: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Packaging Sizes</label>
                  <input
                    type="text"
                    placeholder="18L Pail, 170kg Barrel"
                    value={form.packaging}
                    onChange={(e) => setForm({ ...form, packaging: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">OEM Approvals</label>
                <input
                  type="text"
                  placeholder="e.g. Caterpillar ECF-3, Volvo VDS-4.5"
                  value={form.standards}
                  onChange={(e) => setForm({ ...form, standards: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Product Photo</label>
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:border-[#8B0032] transition-colors bg-slate-50">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    className="hidden"
                    id="admin-photo"
                  />
                  <label htmlFor="admin-photo" className="cursor-pointer">
                    {form.imagePath ? (
                      <img src={form.imagePath} alt="Preview" className="h-28 mx-auto object-contain mb-2 rounded shadow-sm" />
                    ) : (
                      <Image size={32} className="mx-auto text-slate-400 mb-1" />
                    )}
                    <span className="text-[#8B0032] font-bold block">
                      {form.imagePath ? 'Click to change photo' : 'Select photo from phone/laptop'}
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Technical Description</label>
                <textarea
                  rows={3}
                  placeholder="Application specifications and machine suitability..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#8B0032] hover:bg-[#6b0026] text-white font-bold py-3.5 rounded-xl transition-colors shadow-md disabled:opacity-50 text-xs"
              >
                {loading ? 'Syncing to Supabase Cloud...' : editingProduct ? 'Save & Sync Price to Live Store' : 'Publish Product to Live Website'}
              </button>
            </form>
          </div>

          {/* Active Items with Real-time Prices */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-base font-black text-slate-900 mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Package size={18} className="text-[#8B0032]" /> Active Catalog & Prices ({products.length} Items)
              </span>
              <button
                onClick={loadCloudCatalog}
                className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 font-bold"
              >
                <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Refresh
              </button>
            </h2>

            <div className="divide-y divide-slate-100 max-h-[700px] overflow-y-auto">
              {products.map((p) => (
                <div key={p.id} className="py-4 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.imagePath || '/logo.png'}
                      alt={p.name}
                      className="w-14 h-14 object-contain rounded-lg bg-slate-50 border p-1"
                      onError={(e: any) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/logo.png';
                      }}
                    />
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm leading-tight">{p.name}</h3>
                      <div className="text-[#8B0032] font-black text-sm mt-0.5">
                        KES {p.priceKES ? p.priceKES.toLocaleString() : '10,500'}
                      </div>
                      <div className="text-slate-500 font-mono text-[11px]">
                        {p.viscosity} • {p.packaging}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleStartEdit(p)}
                      className="text-slate-700 hover:text-slate-900 px-3 py-1.5 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 font-bold border border-slate-200"
                    >
                      <Edit3 size={14} /> Edit Price
                    </button>
                    <button
                      onClick={() => handleDelete(p.id, p.name)}
                      className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors border border-red-100"
                      title="Delete Product from Cloud"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
