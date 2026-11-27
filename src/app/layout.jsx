import './globals.css';

export const metadata = {
  title: 'Arsip Surat — PT. NS Prime Indonesia',
  description: 'Sistem Pengelolaan Arsip Surat PT. NS Prime Indonesia',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="bg-paper text-slate-800 antialiased">{children}</body>
    </html>
  );
}
