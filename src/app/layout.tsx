import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "FitCoach AI — Personal AI Workout Planner & Coach",
  description:
    "Generate highly personalized workout routines, log your sessions, track progress, and chat with your dedicated AI Coach. Modern design, responsive layout.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} h-full antialiased`}
      style={{ colorScheme: "dark" }}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background-base text-foreground font-sans selection:bg-primary-orange selection:text-white">
        <script
          id="theme-initializer"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const theme = localStorage.getItem('theme');
                  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  if (theme === 'light' || (!theme && !systemPrefersDark)) {
                    document.documentElement.classList.add('light');
                  } else {
                    document.documentElement.classList.remove('light');
                  }
                } catch (e) {}
              })()
            `,
          }}
        />
        <Providers>
          <div className="relative min-h-screen flex flex-col">
            {/* Ambient Background Glows */}
            <div className="absolute top-[-10%] left-[-10%] glow-radial-orange" />
            <div className="absolute bottom-[20%] right-[-10%] glow-radial-lime" />
            
            <main className="flex-1 flex flex-col relative z-10">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
