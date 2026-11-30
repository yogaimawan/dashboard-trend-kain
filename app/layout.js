import "./globals.css";

export const metadata = {
  title: "Dashboard Tren Kain — supplierkain.com",
  description: "Pantau kain yang lagi ramai dibahas di Instagram, Threads, dan Facebook. Data dari pencarian publik, diperbarui harian.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
