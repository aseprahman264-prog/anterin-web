import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'id.anterin.app',
  appName: 'ANTERiN',
  webDir: 'public',
  server: {
    url: 'https://anterin-web.vercel.app/', // <-- Ganti dengan URL Vercel mas
    cleartext: false,
  },
};

export default config;