import "./globals.css";

export const metadata = {
  title: "SQUAD — Drop 001 waitlist",
  description:
    "Join the SQUAD Drop 001 list. Tees, armless tops, beanies and polos. Limited run, ₦15,000–₦25,000. Opens 31 January 2027.",
};

export const viewport = {
  themeColor: "#0B0A09",
  colorScheme: "dark",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/archivo-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          as="image"
          href="/images/drop-001-mobile.avif"
          type="image/avif"
          media="(max-width: 1080px)"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/images/drop-001-desktop.avif"
          type="image/avif"
          media="(min-width: 1081px)"
          fetchPriority="high"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
