import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.cantonesing.app',
  appName: 'CantoneSing',
  webDir: 'dist',
  // Capacitor generates .iOS(.v18) in the Swift package for our 18.4 target.
  experimental: { ios: { spm: { swiftToolsVersion: '6.0' } } },
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
  },
}

export default config
