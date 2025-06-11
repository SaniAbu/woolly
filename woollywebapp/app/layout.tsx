import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import '@mantine/core/styles.css';
import Image from "next/image";
import { Notifications } from '@mantine/notifications';


import {
  ColorSchemeScript,
  MantineProvider,
  mantineHtmlProps,
  Box,
  Text,
  Flex,
} from '@mantine/core';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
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
          <Box
            component="header"
            style={{
              backgroundColor: "pink",
              padding: "1rem",
              position: "relative",
            }}
          >
            <Flex align="center" justify="center" style={{ position: "relative" }}>
              {/* Left-aligned logo (absolutely positioned) */}
              <Box style={{ position: "absolute", left: 16 }}>
                <Image
                  src="/logo.svg"
                  alt="Logo"
                  width={32}
                  height={32}
                />
              </Box>

              {/* Centered title */}
              <Text fw={700}>Woolly Web App</Text>
            </Flex>
          </Box>
          {children}
        </MantineProvider>
      </body>
    </html>
  );
}
