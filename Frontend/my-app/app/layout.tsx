import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./mobile-scroll.css";
import { AuthProvider } from "../src/contexts/AuthContext";
import ThemeProvider from "../src/providers/ThemeProvider";
import { RootRouteGuard } from "../src/components";
import ProfileCompletionGuard from "../src/hooks/useProfileCompletion";
import ChatProvider from "../src/components/ChatProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VuelaVuela - Sistema de Reservas",
  description: "Sistema de reservas de vuelos",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <AuthProvider>
            <RootRouteGuard>
              <ProfileCompletionGuard>
                <ChatProvider>
                  {children}
                </ChatProvider>
              </ProfileCompletionGuard>
            </RootRouteGuard>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
