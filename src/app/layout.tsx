import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/components/theme-provider';
import { QueryProvider } from '@/components/providers/query-provider';
import { SoundProvider } from '@/components/providers/sound-provider';
import './globals.css';

export const metadata: Metadata = {
  title: 'TangentCore — AI Search Intelligence & Agency Growth OS',
  description: 'TangentCore is a Scalezix Venture entity under scalezix.com. Benchmark how ChatGPT, Gemini, Claude, Perplexity, Grok & DeepSeek rank your clients, ship AI-ready content & schema, and turn visibility into qualified pipeline at tangentcore.in.',
  verification: {
    google: [
      '1Pi90OpG7fMdyDpdXEsy8htYND4h-eWxgBoSqJsbqhY',
      'b2foknT-us0J8fiUh-Ts70-AFMa-z9--AaQ8fXKvc4I',
    ],
  },
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=Outfit:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  localStorage.removeItem('tangentcore-theme');
                  var pref = localStorage.getItem('tc-theme-pref');
                  if (pref === 'dark') {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light');
                  } else {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.classList.add('light');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="antialiased bg-[#FCFCFB] text-[#181818] dark:bg-[#08090B] dark:text-[#F6F6F4] min-h-screen overflow-x-hidden w-full max-w-full" suppressHydrationWarning>
        <QueryProvider>
          <ThemeProvider>
            <SoundProvider>
              {children}
              <Toaster position="top-right" richColors />
            </SoundProvider>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
