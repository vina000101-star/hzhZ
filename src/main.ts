import './style.css';
import { Game } from './Game';

const game = new Game();
game.start().catch((error: unknown) => {
  console.error('Gagal memulai game:', error);
  const label = document.getElementById('load-label');
  if (label) label.textContent = 'Gagal memuat. Coba browser Chrome/Edge terbaru.';
});