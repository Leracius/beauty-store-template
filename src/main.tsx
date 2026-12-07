import { createRoot } from 'react-dom/client';
import { Header3DEmblem } from './components/Header3DEmblem.tsx';

const mountNode = document.getElementById('header-3d-root') ?? document.getElementById('root');

if (mountNode) {
  createRoot(mountNode).render(<Header3DEmblem />);
}
