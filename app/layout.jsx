import './globals.css';

export const metadata = {
  title: 'Galeri',
  description: 'Semua TV di sini rusak. Coba deketin.',
  robots: { index: false, follow: false, nocache: true },
  openGraph: { title: 'Galeri', description: 'Semua TV di sini rusak. Coba deketin.' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0a0820',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;600;700&family=Lora:ital,wght@0,400;0,500;1,400&family=VT323&display=swap"
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
