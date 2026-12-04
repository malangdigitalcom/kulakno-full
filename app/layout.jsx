import "./globals.css";
import BarBandingkan from "@/components/BarBandingkan";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { KeranjangProvider } from "@/components/KeranjangProvider";
import { ambilSiteUrl } from "@/lib/site";
import { toko } from "@/lib/toko";

export const metadata = {
  metadataBase: new URL(ambilSiteUrl()),
  title: `${toko.nama} — Group-Buying Bahan Baku UMKM`,
  description: toko.tagline,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport = {
  themeColor: "#1f6b4f",
};

const skripTema = `(function(){try{var t=localStorage.getItem("kulakno-tema");var d=t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d){document.documentElement.classList.add("dark");}else{document.documentElement.classList.remove("dark");}}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: skripTema }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap"
        />
      </head>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <KeranjangProvider>
          <Header />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4">{children}</main>
          <Footer />
          <BarBandingkan />
        </KeranjangProvider>
      </body>
    </html>
  );
}
