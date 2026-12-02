import './globals.css';

export const metadata = {
  title: 'Mercusuar',
  description: 'Baca pelan-pelan ya.',
  robots: { index: false, follow: false, nocache: true },
  openGraph: { title: 'Mercusuar', description: 'Baca pelan-pelan ya.' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#120f3d',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;600;700&family=Lora:ital,wght@0,400;0,500;1,400&display=swap"
        />
      </head>
      <body className="hidden-ui" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
