// CSS imports
import '../styles/styles.css';

// JS imports
import App from './pages/app';
import { decodeJwt } from './utils/jwt-decode.js';

import Navbar from './utils/navbar.js';

// Render Navbar saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
  const userProfileContainer = document.getElementById('user-profile-container');
  userProfileContainer.innerHTML = Navbar.render();
  Navbar.afterRender(); // untuk event logout
});


document.addEventListener('DOMContentLoaded', async () => {
  localStorage.setItem('accessToken', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLUZvQXVIaXd6WHd5Q0tDOTMiLCJpYXQiOjE3NDQ1MTY4NTF9.oecqEW0ocr26VrnTHIFmcKLHvkmumzzJEfNp6TguFDg');
  // Inisialisasi router
  const app = new App({
    content: document.querySelector('#main-content'),
    drawerButton: document.querySelector('#drawer-button'),
    navigationDrawer: document.querySelector('#navigation-drawer'),
  });
  await app.renderPage();

  // Jalankan ulang renderPage saat hash berubah
  window.addEventListener('hashchange', async () => {
    await app.renderPage();
  });
});