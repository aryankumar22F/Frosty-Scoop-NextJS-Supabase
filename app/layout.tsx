import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StoreProvider } from "@/components/store-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Frosty Scoop | A little scoop of happy",
    template: "%s | Frosty Scoop",
  },
  description:
    "Find your new favourite at Frosty Scoop. Explore our menu of scoops, sundaes, shakes, and special flavours.",
  openGraph: {
    title: "Frosty Scoop | A little scoop of happy",
    description: "A little scoop of happy, made for your everyday moments.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <StoreProvider>
          <a className="skip-link" href="#main-content">Skip to content</a>
          <SiteHeader />
          <main id="main-content">{children}</main>
          <SiteFooter />
        </StoreProvider>
      </body>
    </html>
  );
}
