document.addEventListener("DOMContentLoaded", () => {
  // Ambil data akun dari localStorage (disimpan dengan key 'akun')
  const akun = JSON.parse(localStorage.getItem("akun"));

  if (akun) {
    // Jika ada akun tersimpan, tampilkan elemen profil di navbar
    const userProfileContainer = document.getElementById("user-profile-container");

    // Tambahkan nama akun dan tombol edit ke dalam navbar
    userProfileContainer.innerHTML = `
      <span class="user-name">${akun.nama || 'Akun Demo'}</span>
      <button id="btn-edit-akun">✎</button>
    `;

    // Tambahkan event listener ke tombol edit
    document.getElementById("btn-edit-akun").addEventListener("click", () => {
      const popup = document.getElementById("account-popup");

      // Isi input field di popup dengan data akun
      document.getElementById("acc-id").value = akun.id || "";
      document.getElementById("acc-nama").value = akun.nama || "";
      document.getElementById("acc-email").value = akun.email || "";
      document.getElementById("acc-nohp").value = akun.nohp || "";
      document.getElementById("acc-ketertarikan").value = akun.ketertarikan || "";

      // Tampilkan popup edit
      popup.style.display = "block";
    });
  }
});
