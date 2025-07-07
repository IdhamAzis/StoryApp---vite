import routes from '../routes/routes';
import { getActiveRoute } from '../routes/url-parser';

class App {
  #content = null;
  #drawerButton = null;
  #navigationDrawer = null;
  _currentPage = null; // Menyimpan instance halaman aktif sebelumnya

  constructor({ navigationDrawer, drawerButton, content }) {
    this.#content = content;
    this.#drawerButton = drawerButton;
    this.#navigationDrawer = navigationDrawer;

    this.#setupDrawer();
  }

  // Setup untuk tombol drawer dan menutup otomatis saat klik luar
  #setupDrawer() {
    this.#drawerButton.addEventListener('click', () => {
      this.#navigationDrawer.classList.toggle('open');
    });

    document.body.addEventListener('click', (event) => {
      if (
        !this.#navigationDrawer.contains(event.target) &&
        !this.#drawerButton.contains(event.target)
      ) {
        this.#navigationDrawer.classList.remove('open');
      }

      // Tutup drawer setelah klik menu
      this.#navigationDrawer.querySelectorAll('a').forEach((link) => {
        if (link.contains(event.target)) {
          this.#navigationDrawer.classList.remove('open');
        }
      });
    });
  }

  // Fungsi untuk me-render halaman berdasarkan route aktif
  async renderPage() {
    const url = getActiveRoute();
    const page = routes[url];

    // Debugging: log untuk memastikan route cocok
    console.log('[Routing] Current route:', url);

    // Jika route tidak ditemukan, tampilkan 404
    if (!page) {
      this.#content.innerHTML = '<h2>404 - Page Not Found</h2>';
      return;
    }

    // Hentikan halaman sebelumnya jika punya fungsi destroy (misal, stop kamera)
    if (this._currentPage && typeof this._currentPage.destroy === 'function') {
      this._currentPage.destroy();
    }

    // Render halaman baru
    this.#content.innerHTML = await page.render();
    await page.afterRender();

    // Simpan halaman sekarang untuk destroy nanti
    this._currentPage = page;
  }
}

export default App;
