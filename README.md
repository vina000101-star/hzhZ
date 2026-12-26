# Wuxia Snowfall — The White Swordsman

Game 3D third-person eksplorasi dengan karakter pendekar berambut putih dan pedang. Dibangun menggunakan Three.js, TypeScript strict, Vite, post-processing, dan PWA. Karakter prosedural langsung bisa dimainkan; model GLB bisa ditambahkan kemudian.

## Jalankan lokal
```bash
npm install
npm run dev
```
Buka URL lokal dari Vite. Untuk build produksi:
```bash
npm run build
npm run preview
```

## Kontrol
- **W A S D**: bergerak
- **Shift**: berlari
- **Mouse**: putar kamera (klik layar untuk mengunci pointer)
- **Joystick kiri**: bergerak di HP
- **RUN**: tahan untuk berlari di HP
- **Geser sisi kanan layar**: putar kamera di HP

Game ini sengaja berfokus pada berjalan/berlari dan eksplorasi. Belum ada sistem serang, lompat, jongkok, quest, atau musuh.

## Deploy GitHub Pages
1. Buat repository GitHub baru.
2. Upload seluruh isi folder proyek ini ke root repository (jangan masukkan ke folder tambahan).
3. Pastikan branch utama bernama `main`.
4. Buka **Settings → Pages → Build and deployment → Source: GitHub Actions**.
5. Push ke `main`. Workflow `.github/workflows/deploy.yml` akan install dependency, build, lalu deploy folder `dist`.
6. Buka URL yang muncul di tab **Actions → deploy** atau **Settings → Pages**.

## Mengganti karakter dengan model GLB
Karakter saat ini adalah placeholder 3D prosedural yang menyerupai pendekar di gambar: rambut putih panjang, jubah putih, sabuk gelap, dan pedang. Untuk model GLB:
1. Letakkan file di `public/models/character.glb`.
2. Pastikan model menghadap arah **-Z** dan skala tinggi sekitar 1.8 unit.
3. Siapkan rig humanoid dan animasi bernama `Idle`, `Walk`, `Run` bila tersedia.
4. Integrasikan `GLTFLoader` dan `AnimationMixer` pada `PlayerController.ts`, lalu pasang pedang ke bone tangan kanan (misalnya `RightHand`). Placeholder tetap tersedia jika model tidak ditemukan.

## Catatan kualitas/performa
- Menggunakan WebGL2, ACES filmic tone mapping, soft shadows, fog, salju bergerak, pepohonan, gunung, dan post-processing SSAO + Bloom + SMAA.
- Jika performa rendah, SSAO dimatikan dan pixel ratio diturunkan otomatis.
- Kualitas visual aktual dipengaruhi GPU, layar, browser, dan resolusi perangkat. Target “HD” bukan jaminan kualitas AAA pada semua HP.
- HDRI/PBR eksternal tidak disertakan agar project langsung build tanpa ketergantungan asset pihak ketiga. Lingkungan memakai material prosedural.
