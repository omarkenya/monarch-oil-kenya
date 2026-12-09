"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { initialProducts, Product, PackagingOption } from '@/data/products';
import { PlusCircle, Trash2, Edit3, Image, LogOut, CheckCircle, Package, AlertCircle, X, Cloud, RefreshCw, Plus, Minus, UserCheck, KeyRound, ShieldAlert } from 'lucide-react';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://cdjhllxpqwjpbsfncbvc.supabase.co";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_-INMlNgW9Dmq9-fLNLmD0Q_uCPPY89H";

interface AdminUser {
  email: string;
  password?: string;
  role: string;
}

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
  const [currentAdminEmail, setCurrentAdminEmail] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  
  // Admin & Staff Management State
  const [adminList, setAdminList] = useState<AdminUser[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('monarch_admins_list');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {}
      }
    }
    return [
      { email: 'omarkenya4@gmail.com', role: 'Master Admin' }
    ];
  });
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');

  // Catalog State
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [cloudStatus, setCloudStatus] = useState<'checking' | 'connected' | 'error'>('checking');

  // Product Form State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState({
    name: '',
    category: 'engine' as Product['category'],
    model: '',
    viscosity: '',
    standards: '',
    application: '',
    description: '',
    imagePath: '',
    options: [
      { size: '18L Pail', priceKES: 9100 },
      { size: '200L Steel Drum', priceKES: 92000 }
    ] as PackagingOption[],
  });

  // Load products from Supabase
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
          const mapped: Product[] = data.map((d: any) => {
            let opts: PackagingOption[] = [
              { size: d.packaging || '18L Pail', priceKES: Number(d.price_kes) || 9000 }
            ];
            if (d.options) {
              try {
                opts = typeof d.options === 'string' ? JSON.parse(d.options) : d.options;
              } catch (e) {}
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
      setProducts(initialProducts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCloudCatalog();
  }, []);

  // Secure Sign In Handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = emailInput.trim().toLowerCase();

    // Check against authorized admin list or master email
    const match = adminList.find(a => a.email.toLowerCase() === cleanEmail);
    const isMaster = cleanEmail === 'omarkenya4@gmail.com' && passwordInput.length >= 6;
    const isAuthorizedStaff = match && (!match.password || match.password === passwordInput);

    if (isMaster || isAuthorizedStaff) {
      setIsLoggedIn(true);
      setCurrentAdminEmail(cleanEmail);
      setErrorMessage('');
    } else {
      setErrorMessage('Access denied. Invalid credentials.');
    }
  };

  // Add a New Admin / Manager with Password
  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail || !newAdminPassword) return;

    const emailToAdd = newAdminEmail.trim().toLowerCase();
    if (adminList.some(a => a.email.toLowerCase() === emailToAdd)) {
      setErrorMessage('This admin email already exists.');
      return;
    }

    const updated = [
      ...adminList,
      { email: emailToAdd, password: newAdminPassword, role: 'Plant Manager' }
    ];

    setAdminList(updated);
    localStorage.setItem('monarch_admins_list', JSON.stringify(updated));
    setNewAdminEmail('');
    setNewAdminPassword('');
    setMessage(`New manager "${emailToAdd}" authorized successfully!`);
    setTimeout(() => setMessage(''), 3500);
  };

  const handleRemoveAdmin = (emailToRemove: string) => {
    if (emailToRemove.toLowerCase() === 'omarkenya4@gmail.com') {
      alert('Cannot remove Master Admin account.');
      return;
    }
    if (confirm(`Revoke admin access for ${emailToRemove}?`)) {
      const updated = adminList.filter(a => a.email !== emailToRemove);
      setAdminList(updated);
      localStorage.setItem('monarch_admins_list', JSON.stringify(updated));
      setMessage(`Removed admin access for ${emailToRemove}`);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const compressed = await compressImage(file);
        setForm({ ...form, imagePath: compressed });
      } catch (err) {
        setErrorMessage('Failed to process photo.');
      }
    }
  };

  const handleOptionChange = (index: number, field: 'size' | 'priceKES', value: string | number) => {
    const updated = [...form.options];
    updated[index] = { ...updated[index], [field]: value };
    setForm({ ...form, options: updated });
  };

  const addOptionField = () => {
    setForm({
      ...form,
      options: [...form.options, { size: 'New Packaging Size', priceKES: 10000 }]
    });
  };

  const removeOptionField = (index: number) => {
    if (form.options.length <= 1) return;
    setForm({
      ...form,
      options: form.options.filter((_, i) => i !== index)
    });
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
            packaging: form.options[0]?.size || 'Standard',
            price_kes: form.options[0]?.priceKES || 0,
            options: form.options,
            image_url: form.imagePath || '/logo.png',
            application: form.application,
            description: form.description,
          }),
        });

        if (!res.ok) throw new Error('Failed to update in Supabase');
        setMessage(`Updated "${form.name}" across all devices!`);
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
            standards: form.standards,
            packaging: form.options[0]?.size || 'Standard',
            price_kes: form.options[0]?.priceKES || 0,
            options: form.options,
            image_url: form.imagePath || '/logo.png',
            application: form.application,
            description: form.description,
          }),
        });

        if (!res.ok) throw new Error('Failed to save to Supabase');
        setMessage(`Published "${form.name}" live to Athi River store!`);
      }

      setForm({
        name: '',
        category: 'engine',
        model: '',
        viscosity: '',
        standards: '',
        application: '',
        description: '',
        imagePath: '',
        options: [
          { size: '18L Pail', priceKES: 9100 },
          { size: '200L Steel Drum', priceKES: 92000 }
        ],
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
      model: p.model || p.viscosity,
      viscosity: p.viscosity,
      standards: p.standards,
      application: p.application,
      description: p.description,
      imagePath: p.imagePath || '',
      options: p.options && p.options.length > 0 ? p.options : [
        { size: '18L Pail', priceKES: 9000 },
        { size: '200L Steel Drum', priceKES: 90000 }
      ],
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

  // =========================================================================
  // LOGIN SCREEN (CLEAN, NO PERSONAL EMAIL LEAKS)
  // =========================================================================
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 font-sans">
        <div className="bg-white rounded-2xl max-w-sm w-full p-8 shadow-2xl border border-slate-100">
          <div className="text-center mb-6">
            <div className="inline-block bg-[#8B0032] text-white text-xs font-black px-3 py-1 rounded mb-2">
              MONARCH PORTAL
            </div>
            <h1 className="text-xl font-black text-slate-900">Plant Staff Access</h1>
            <p className="text-xs text-slate-500 mt-1">Authorized personnel only</p>
          </div>

          {errorMessage && (
            <div className="text-xs text-red-600 bg-red-50 p-3 rounded-lg mb-4 font-bold flex items-center gap-1.5">
              <ShieldAlert size={14} /> {errorMessage}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Staff Email</label>
              <input
                required
                type="email"
                placeholder="name@company.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-3 focus:outline-[#8B0032]"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Password</label>
              <input
                required
                type="password"
                placeholder="••••••••"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-3 focus:outline-[#8B0032]"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#8B0032] hover:bg-[#6b0026] text-white font-bold py-3 rounded-lg transition-colors shadow-md text-xs"
            >
              Sign In to Management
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

  // =========================================================================
  // ADMIN DASHBOARD
  // =========================================================================
  return (
    <div className="min-h-screen bg-slate-50 font-sans p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Bar */}
        <div className="flex flex-wrap justify-between items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <div className="text-[11px] font-bold text-[#8B0032] tracking-wider uppercase">
              Athi River Plant (Near Toptank Greyland)
            </div>
            <h1 className="text-2xl font-black text-slate-900">Packaging & Price Manager</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-slate-500">Active Staff: {currentAdminEmail}</span>
              <span className="text-slate-300">•</span>
              {cloudStatus === 'connected' ? (
                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded font-bold flex items-center gap-1 border border-emerald-200">
                  <Cloud size={12} className="text-emerald-600" /> Supabase Cloud Connected
                </span>
              ) : (
                <span className="text-[10px] text-red-700 bg-red-50 px-2.5 py-0.5 rounded font-bold flex items-center gap-1 border border-red-200">
                  <AlertCircle size={12} /> Local Mode
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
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
          <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 border border-emerald-200">
            <CheckCircle size={16} /> {message}
          </div>
        )}

        {errorMessage && (
          <div className="p-4 bg-red-50 text-red-800 rounded-xl text-xs font-bold flex items-center gap-2 border border-red-200">
            <AlertCircle size={16} /> {errorMessage}
          </div>
        )}

        {/* =========================================================================
            ADMIN & STAFF MANAGEMENT SECTION
            ========================================================================= */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-4 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <UserCheck size={18} className="text-[#8B0032]" /> Authorized Admins &amp; Staff Passwords
              </h2>
              <p className="text-xs text-slate-500">Authorize other managers to log in and manage prices without sharing master keys.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Add New Admin Form */}
            <form onSubmit={handleCreateAdmin} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
              <div className="font-bold text-slate-800">Add New Manager / Staff Account:</div>
              <div>
                <label className="block text-slate-600 mb-1">New Manager Email</label>
                <input
                  required
                  type="email"
                  placeholder="manager@company.com"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Set Password</label>
                <input
                  required
                  type="password"
                  placeholder="Create password"
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                />
              </div>
              <button
                type="submit"
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-1.5 transition-colors"
              >
                <KeyRound size={13} /> Grant Admin Access
              </button>
            </form>

            {/* List of Active Admins */}
            <div className="space-y-2">
              <div className="font-bold text-slate-800 text-xs">Currently Authorized Accounts:</div>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white overflow-hidden">
                {adminList.map((adm, i) => (
                  <div key={i} className="p-3 flex justify-between items-center text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{adm.email}</div>
                      <div className="text-[10px] text-slate-400">{adm.role}</div>
                    </div>
                    {adm.email.toLowerCase() !== 'omarkenya4@gmail.com' && (
                      <button
                        onClick={() => handleRemoveAdmin(adm.email)}
                        className="text-red-500 hover:text-red-700 text-xs font-bold"
                      >
                        Revoke Access
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            CATALOG MANAGEMENT (PRODUCTS, PACKAGING & PRICES)
            ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add / Edit Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                {editingProduct ? <Edit3 size={18} className="text-[#8B0032]" /> : <PlusCircle size={18} className="text-[#8B0032]" />}
                {editingProduct ? `Edit: ${editingProduct.name}` : 'Add Product with Packaging Sizes'}
              </h2>
              {editingProduct && (
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setForm({
                      name: '',
                      category: 'engine',
                      model: '',
                      viscosity: '',
                      standards: '',
                      application: '',
                      description: '',
                      imagePath: '',
                      options: [
                        { size: '18L Pail', priceKES: 9100 },
                        { size: '200L Steel Drum', priceKES: 92000 }
                      ]
                    });
                  }}
                  className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1"
                >
                  <X size={14} /> Cancel
                </button>
              )}
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Product Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Uni-Power Heavy Duty Gear Oil GL-5"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                />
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
                  <option value="drivetrain">Gear & Transmission Oil</option>
                  <option value="industrial">Industrial Gear Oil</option>
                  <option value="grease">Heavy Industrial Grease</option>
                  <option value="specialty">Specialty Fluids</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Viscosity / Grade</label>
                  <input
                    required
                    type="text"
                    placeholder="85W-90 or 68#"
                    value={form.viscosity}
                    onChange={(e) => setForm({ ...form, viscosity: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Model Code</label>
                  <input
                    type="text"
                    placeholder="GL-5 or HM 68#"
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-[#8B0032]"
                  />
                </div>
              </div>

              {/* Packaging Options Builder */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="flex justify-between items-center mb-2">
                  <label className="font-black text-slate-800 text-[11px] uppercase">
                    Packaging Sizes &amp; Prices (KSH)
                  </label>
                  <button
                    type="button"
                    onClick={addOptionField}
                    className="text-[#8B0032] hover:text-[#6b0026] text-[11px] font-bold flex items-center gap-1"
                  >
                    <Plus size={12} /> Add Size
                  </button>
                </div>

                <div className="space-y-2">
                  {form.options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Size (e.g. 18L Pail)"
                        value={opt.size}
                        onChange={(e) => handleOptionChange(idx, 'size', e.target.value)}
                        className="flex-1 border border-slate-300 rounded-lg p-2 text-xs bg-white"
                      />
                      <input
                        type="number"
                        placeholder="Price KSH"
                        value={opt.priceKES}
                        onChange={(e) => handleOptionChange(idx, 'priceKES', Number(e.target.value))}
                        className="w-24 border border-slate-300 rounded-lg p-2 text-xs font-black text-[#8B0032] bg-white"
                      />
                      {form.options.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeOptionField(idx)}
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          <Minus size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Specification / Approvals</label>
                <input
                  type="text"
                  placeholder="e.g. API GL-5 • Extreme Pressure"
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
                <label className="font-bold text-slate-700 block mb-1">Application Description</label>
                <textarea
                  rows={2}
                  placeholder="Application recommendations..."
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
                {loading ? 'Syncing to Cloud...' : editingProduct ? 'Save Packaging & Prices' : 'Publish Product to Live Website'}
              </button>
            </form>
          </div>

          {/* Active Items */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-base font-black text-slate-900 mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Package size={18} className="text-[#8B0032]" /> Active Catalog ({products.length} Products)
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
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {p.options && p.options.length > 0 ? (
                          p.options.map((opt, i) => (
                            <span key={i} className="bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded text-[10px] border border-slate-200">
                              {opt.size}: <strong className="text-[#8B0032]">KSH {opt.priceKES.toLocaleString()}</strong>
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 text-[10px]">Standard Packaging</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleStartEdit(p)}
                      className="text-slate-700 hover:text-slate-900 px-3 py-1.5 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 font-bold border border-slate-200"
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(p.id, p.name)}
                      className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors border border-red-100"
                      title="Delete Product"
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
