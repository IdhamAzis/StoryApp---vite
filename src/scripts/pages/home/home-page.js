
export default class HomePage {
  async render() {
    return `
      <style>
        *, html, body {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          font-family: sans-serif;
        }

        h1 {
          text-align: center;
          font-size: 2rem;
          margin-top: 20px;
          margin-bottom: 20px;
          color: #fff;
        }

        .story {
          min-height: 100vh;
          background-color: #2c3e50;
          padding: 20px 0;
        }

        .container-data {
          width: 90%;
          margin: auto;
          background-color: #1DCD9F;
          padding: 20px;
              border-radius: 12px;
        }

        .daftar-data {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 20px;
        }

        .story-card {
          width: 250px;
          background-color: #fff;
          border-radius: 12px;
          box-shadow: 0 4px 8px rgba(0,0,0,0.1);
          padding: 20px;
          text-align: left;
          transition: 0.3s;
          font-size: 14px;
        }


        .story-card:hover {
          transform: scale(1.05);
        }

        .story-card img {
          width: 100%;
          height: 150px;
          object-fit: cover;
          border-radius: 8px;
        }

        .container-map{
          padding: 50px 0;
          background-color: #2c3e50;
          color: white;
          text-align: center;
        }

        .bg-map{
          width: 90%;
          height: 80vh;
          margin: auto;
          background-color: #1DCD9F;
          padding: 20px;
          border-radius: 12px;
        }

        .map {
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
        }
      </style>



     <section class="story">
        <h1>Sharing Stories</h1>
        <div class="container-data">
          <div class="daftar-data" id="data-story"></div>
        </div>
      </section>

      <section class="container-map">
        <h1>Map</h1>
        <h3>Take a look at the map below
            from various people all over Indonesia or even the world use this ChilllBuddy, and you can find them wherever they are
        </h3>
        <div class="bg-map">
          <div id="map" class="map"></div>
        </div>
      </section>
    `;
  }

  async afterRender() {
    try {
      const stories = await getData();
      const now = new Date();
      const dataStory = document.getElementById('data-story');
      const locationGroups = {};
      dataStory.innerHTML = '';
  
      // Akun default
      if (!localStorage.getItem('userAccount')) {
        const defaultAcc = {
          id: crypto.randomUUID().slice(0, 21),
          nama: 'Akun',
          email: '-',
          noHp: '-',
          ketertarikan: '',
        };
        localStorage.setItem('userAccount', JSON.stringify(defaultAcc));
      }
  
      const userAccount = JSON.parse(localStorage.getItem('userAccount'));
  
      // Tombol profil
      const userProfileBtn = document.getElementById('user-profile-button');
if (userProfileBtn) {
  userProfileBtn.addEventListener('click', () => {
    const popup = document.getElementById('account-popup');
    popup.style.display = popup.style.display === 'none' ? 'block' : 'none';

    document.getElementById('acc-id').value = userAccount.id;
    document.getElementById('acc-nama').value = userAccount.nama;
    document.getElementById('acc-email').value = userAccount.email;
    document.getElementById('acc-nohp').value = userAccount.noHp;
    document.getElementById('acc-ketertarikan').value = userAccount.ketertarikan;
  });
}


      const profileContainer = document.getElementById('user-profile-container');
      profileContainer.innerHTML = `<a href="#" id="user-profile-button">${userAccount.nama}</a>`;
  
      // Form akun
      document.getElementById('user-profile-button').addEventListener('click', () => {
        const popup = document.getElementById('account-popup');
        popup.style.display = popup.style.display === 'none' ? 'block' : 'none';
  
        document.getElementById('acc-id').value = userAccount.id;
        document.getElementById('acc-nama').value = userAccount.nama;
        document.getElementById('acc-email').value = userAccount.email;
        document.getElementById('acc-nohp').value = userAccount.noHp;
        document.getElementById('acc-ketertarikan').value = userAccount.ketertarikan;
      });
  
      document.getElementById('acc-batal').addEventListener('click', () => {
      const popup = document.getElementById('account-popup');
      popup.style.display = 'none';
      });

  
      document.getElementById('acc-simpan').addEventListener('click', () => {
        const newId = document.getElementById('acc-id').value.trim();
        const newNama = document.getElementById('acc-nama').value.trim();
        const newEmail = document.getElementById('acc-email').value.trim();
        const newNoHp = document.getElementById('acc-nohp').value.trim();
        const newKet = document.getElementById('acc-ketertarikan').value.trim();
  
        if (newId.length !== 21) return alert('ID harus tepat 21 karakter.');
        if (newNama.length > 50 || newEmail.length > 50 || newNoHp.length > 13)
          return alert('Panjang Nama, Email, atau No HP melebihi batas.');
        if (newId !== userAccount.id && !confirm('Anda mengubah ID akun. Akun akan dianggap baru. Yakin?')) return;
  
        const newAccount = { id: newId, nama: newNama, email: newEmail, noHp: newNoHp, ketertarikan: newKet };
        localStorage.setItem('userAccount', JSON.stringify(newAccount));
        alert('Akun telah diedit!');
        location.reload();
      });
  
      // Filter hanya story ≤ 24 jam
      const filteredStories = stories.filter((story) => {
        if (!story.createdAt) return false;
        const createdAt = new Date(story.createdAt);
        if (isNaN(createdAt)) return false;
        const age = (now - createdAt) / (1000 * 60 * 60);
        return age < 24;
      });
  
      // Jika kosong, tampilkan pesan dan hentikan
      if (filteredStories.length === 0) {
        dataStory.innerHTML = `<p style="color: gray; font-family: 'Poetsen One', sans-serif; font-size: 1.5rem; text-align: center; margin: 0.5rem;">
        There are no stories uploaded yet, please upload a story in add story.</p>`;
        return;
      }
  
      // Fungsi waktu relatif
      const timeAgo = (createdAt) => {
        const diff = (Date.now() - new Date(createdAt)) / 1000;
        if (diff < 60) return `${Math.floor(diff)} detik yang lalu`;
        if (diff < 3600) return `${Math.floor(diff / 60)} menit yang lalu`;
        if (diff < 86400) return `${Math.floor(diff / 3600)} jam yang lalu`;
        return 'lebih dari 1 hari yang lalu';
      };
  
      // Tampilkan list story
      filteredStories.forEach((story) => {
        const storyElement = document.createElement('div');
        storyElement.classList.add('story-card');
        storyElement.innerHTML = `
          <img src="${story.image || ''}" alt="${story.name}" />
          <h3>${story.name}</h3>
          <p><strong>Deskripsi:</strong> ${story.description || '-'}</p>
          <p><strong>Dibuat pada:</strong> ${new Date(story.createdAt).toLocaleDateString()}</p>
          <p>${timeAgo(story.createdAt)}</p>
          <p><strong>ID:</strong> ${story.id}</p>
        `;
        dataStory.appendChild(storyElement);
      });
  
      // Peta
      const mapContainer = L.DomUtil.get('map');
      if (mapContainer !== null) mapContainer._leaflet_id = null;
      const myMap = L.map('map').setView([-2.548926, 118.0148634], 5);
  
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(myMap);
  
      // Kelompokkan berdasarkan posisi
      filteredStories.forEach((story) => {
        if (!story.lat || !story.lon) return;

        if (isNaN(Number(story.lat)) || isNaN(Number(story.lon))) return;

const lat = Number(story.lat);
const lon = Number(story.lon);
const key = `${lat.toFixed(6)},${lon.toFixed(6)}`;


        if (!locationGroups[key]) locationGroups[key] = [];
        locationGroups[key].push(story);
      });
  
      // Buat marker dengan prev-next
      Object.entries(locationGroups).forEach(([key, storyGroup]) => {
        const [lat, lon] = key.split(',').map(Number);
        let currentIndex = 0;
  
        const container = document.createElement('div');
        container.style.maxWidth = '200px';
  
        const render = () => {
          const s = storyGroup[currentIndex];
          const image = s.image?.startsWith('data:image') ? s.image : '';
          container.innerHTML = `
            ${image ? `<img src="${image}" style="width:100%;border-radius:8px;margin-bottom:6px;" />` : ''}
            <strong>${s.name}</strong><br/>
            <p style="margin:4px 0;">${s.description || '(tidak ada deskripsi)'}</p>
            <div style="text-align:center;">
              <button id="prev-btn" style="margin:4px;"><=Prev</button>
              <span>${currentIndex + 1}/${storyGroup.length}</span>
              <button id="next-btn" style="margin:4px;">Next=></button>
            </div>
          `;
          container.querySelector('#prev-btn').onclick = () => {
            currentIndex = (currentIndex - 1 + storyGroup.length) % storyGroup.length;
            render();
          };
          container.querySelector('#next-btn').onclick = () => {
            currentIndex = (currentIndex + 1) % storyGroup.length;
            render();
          };
        };
  
        render();
        L.marker([lat, lon]).addTo(myMap).bindPopup(container);
      });
  
    } catch (error) {
      console.error('Error fetching data or map:', error);
      const dataStory = document.getElementById('data-story');
      if (dataStory) {
        dataStory.innerHTML = '<p>belum ada cerita apa apa, sialhkan ppergi ke add story untuk menambah cerita.</p>';
      }
    }
  }

}
  

import { getData } from '../../data/api.js';