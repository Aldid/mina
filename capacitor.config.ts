import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.mina.skincare',
  appName: 'Mina',
  webDir: 'dist-ios',
  loggingBehavior: 'none',
  ios: { contentInset: 'never', backgroundColor: '#FAF0F5' },
  server: { hostname: 'localhost' },
};

export default config;
