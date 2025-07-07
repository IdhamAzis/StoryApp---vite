const Navbar = {
  render() {
    const userData = localStorage.getItem('user');
    let html = '';

    if (userData) {
      const user = JSON.parse(userData);
      // Tambahkan ID untuk tombol profil agar bisa dipasang event listener
      html = `
        <a href="#" id="user-profile-button" class="user-name">👤 ${user.username}</a>
        <button id="logout-button">Logout</button>
      `;
    } else {
      html = `<a href="#/login" class="login-account">Login Account</a>`;
    }

    return html;
  },

  afterRender() {
    // Tangkap tombol logout jika ada
    const logoutBtn = document.querySelector('#logout-button');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('user');
        location.reload(); // reload agar tampilan kembali ke login
      });
    }

    // Tangkap tombol profil jika ada (jika user login)
    const profileBtn = document.querySelector('#user-profile-button');
    if (profileBtn) {
      profileBtn.addEventListener('click', (e) => {
        e.preventDefault();
        // Misal nanti kamu punya pop-up akun, bisa toggle di sini
        alert("Profil pengguna diklik!");
      });
    }
  }
};

export default Navbar;
