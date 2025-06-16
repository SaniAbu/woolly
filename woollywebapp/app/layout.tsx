import type { Metadata } from "next";
import { Geist, Geist_Mono, Bree_Serif } from "next/font/google";
import "./globals.css";
import '@mantine/core/styles.css';
import { Notifications } from '@mantine/notifications';
import { TopBar } from "./components/TopBar";
  
import {
  ColorSchemeScript,
  MantineProvider,
  mantineHtmlProps,
} from '@mantine/core';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const breeSerif = Bree_Serif({
  variable: "--font-bree-serif",
  subsets: ["latin"],
  weight: "400"
});

export const metadata: Metadata = {
  title: "Woolly",
  description: "A knitting and crochet website",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${breeSerif.variable} antialiased`}
        style={{ position: 'relative' }}
      >
        <MantineProvider
          theme={{
            components: {
              Modal: {
                styles: {
                  content: {
                    border: '1px solid black',
                    borderRadius: '12px'
                  }
                }
              }
            }
          }}
        >
          <Notifications position="top-right" />
          <TopBar/>
          {children}
        </MantineProvider>
      </body>
    </html>
  );
}
