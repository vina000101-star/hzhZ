import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Relative base agar aman untuk GitHub Pages pada repository subpath.
  base: './',
  plugins: [VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['favicon.svg'],
    manifest: {
      name: 'Wuxia Snowfall',
      short_name: 'Wuxia',
      description: 'Jelajahi dunia pendekar bersalju.',
      theme_color: '#dce8f2',
      background_color: '#101923',
      display: 'standalone',
      start_url: './',
      icons: []
    }
  })]
});