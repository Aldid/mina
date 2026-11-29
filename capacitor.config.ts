import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.mina.skincare',
  appName: 'Mina',
  webDir: 'dist-ios',
  loggingBehavior: 'none',
  ios: { contentInset: 'never', backgroundColor: '#F8F7FA' },
  server: { hostname: 'localhost' },
};

export default config;
