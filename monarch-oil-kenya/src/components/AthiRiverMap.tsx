"use client";
import React, { useEffect } from 'react';
import { MapPin, Navigation, Clock } from 'lucide-react';

interface MapProps {
  lang: 'EN' | 'ZH';
}

export default function AthiRiverMap({ lang }: MapProps) {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      import('leaflet').then((L) => {
        const container = L.DomUtil.get('athi-map');
        if (container && !container.hasChildNodes()) {
          const map = L.map('athi-map').setView([-1.4451, 37.0046], 14);

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
          }).addTo(map);

          const pin = L.divIcon({
            className: 'custom-pin',
            html: `<div style="background-color:#8B0032; width:22px; height:22px; border-radius:50%; border:3px solid #f59e0b; box-shadow:0 2px 8px rgba(0,0,0,0.5);"></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });

          L.marker([-1.4451, 37.0046], { icon: pin })
            .addTo(map)
            .bindPopup(`
              <div style="font-size:12px; font-family:sans-serif; line-height:1.4;">
                <b style="color:#8B0032;">Monarch Lubricating Oil Trading Co. Ltd.</b><br/>
                Athi River Blending & Production Plant, Machakos County<br/>
                Near Toptank Greyland & CITAM Church.<br/>
                <b>Working Hours:</b><br/>
                Mon - Fri: 8:00 AM – 5:00 PM<br/>
                Sat: 8:00 AM – 12:00 PM<br/>
                <b>Direct Dispatch:</b> 18L Pails, 200L Drums.
              </div>
            `)
            .openPopup();
        }
      });
    }
  }, []);

  return (
    <section id="depot" className="py-16 px-6 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-xs font-extrabold text-[#8B0032] tracking-widest uppercase">
            {lang === 'EN' ? 'Strategic Plant Location' : '生产基地位置'}
          </span>
          <h2 className="text-3xl font-black text-[#1a1d24] mt-1">
            {lang === 'EN' ? 'Athi River Production & Blending Plant' : '阿西河直营生产与调配中心'}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[420px]">
            <div id="athi-map" className="w-full h-full min-h-[420px]"></div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
            <div>
              <h3 className="font-extrabold text-[#1a1d24] text-lg mb-4 flex items-center gap-2">
                <MapPin className="text-[#8B0032]" size={20} />
                {lang === 'EN' ? 'Plant Address' : '工厂地址'}
              </h3>
              <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                Athi River, Near Toptank Greyland, Near CITAM Church, Off Mombasa Road, Machakos County, Kenya.
              </p>

              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Navigation size={14} className="text-slate-500" />
                {lang === 'EN' ? 'Direct Supply Corridors' : '物流辐射'}
              </h4>
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                Prompt bulk dispatch to Kitengela stone quarries, cement factories along Mombasa Road, Lukenya, Machakos, and the Nairobi Industrial Area.
              </p>

              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Clock size={14} className="text-amber-500" />
                {lang === 'EN' ? 'Working Hours' : '工作与提货时间'}
              </h4>
              <div className="text-xs text-slate-700 space-y-1 mb-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div className="flex justify-between">
                  <strong>Monday – Friday:</strong> 
                  <span className="font-bold text-[#8B0032]">8:00 AM – 5:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <strong>Saturday:</strong> 
                  <span className="font-bold text-[#8B0032]">8:00 AM – 12:00 PM</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Sunday:</span> 
                  <span>Closed (Scheduled Maintenance)</span>
                </div>
              </div>
              <p className="text-[11px] text-emerald-700 font-bold mt-2">
                ✔ Emergency fleet dispatches supported 24/7 on call.
              </p>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <a
                href="https://www.google.com/maps/dir/?api=1&destination=-1.4451,37.0046"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#1a1d24] hover:bg-slate-900 text-white text-xs font-bold py-3 rounded-lg text-center block transition-colors"
              >
                {lang === 'EN' ? 'Open in Google Maps Directions' : '在谷歌地图中导航'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
