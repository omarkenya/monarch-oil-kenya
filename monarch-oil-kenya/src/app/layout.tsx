import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Monarch Lubricating Oil Trading Co. Ltd. | Athi River, Kenya',
  description: 'Advanced Lubricant Blending & Production Plant in Athi River, Machakos County. Direct factory supply of certified CJ-4/CK-4 engine oils, NAS 8 hydraulic fluids, and 320°C high-temp greases.',
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  openGraph: {
    title: 'Monarch Lubricating Oil Trading Co. Ltd. | Kenya',
    description: 'Direct Factory Production & Blending Plant in Athi River, Machakos County. Serving quarries, cement mills, and heavy equipment fleets.',
    url: 'https://www.monarchoil.co.ke',
    siteName: 'Monarch Lubricants Kenya',
    images: [
      {
        url: 'https://www.monarchoil.co.ke/logo.png',
        width: 800,
        height: 600,
        alt: 'Monarch Lubricating Oil Logo',
      },
    ],
    locale: 'en_KE',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Browser Tab Icon (Favicon) */}
        <link rel="icon" href="/logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logo.png" />
        {/* Leaflet CSS */}
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
