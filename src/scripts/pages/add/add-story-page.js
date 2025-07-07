//import Leaflet dan plugin Leaflet Draw untuk peta interaktif.
import "leaflet/dist/leaflet.css";
import "leaflet-draw/dist/leaflet.draw.css";
import L from "leaflet";
import "leaflet-draw";

export default class AddPage {
  constructor() {
    this.currentStream = null;
    this.streaming = false;

    //mengatur size kamera
    this.width = 480;
    this.height = 480;

    this.activeMarker = null;
    this.selectedImageBase64 = "";
    this.latestLat = null;
    this.latestLon = null;
    this.myMap = null;
  }

  async render() {
    return `
        <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
  
        body {
          font-family: Arial, Helvetica, sans-serif;
        }
  
  
        .main-content {
          background-color: #2c3e50;
          min-height: 100vh;
        }
  
        .page-wrapper {
          display: flex;
          flex-direction: column;
          gap: 40px;
          padding-block: 40px;
        }
  
        .section {
          padding: 32px;
          border-radius: 20px;
          max-width: 1300px;
          margin-inline: auto;
        }
  
        .section--dark {
          background-color: #1DCD9F;
          width: 80%;
          color: white;
        }
  
        .section--green {
          background-color: #1DCD9F;
          color: white;
          text-align: center;
          width: 80%;
        }
  
        h2 {
          text-align: center;
          font-size: 2rem;
          margin-bottom: 20px;
        }
  
        .camera {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }
  
        .camera__video {
          background-color: #3d3d3d;
          transform: scaleX(-1);
          width: 480px;
          height: 480px;
        }
  
        .camera__canvas {
          display: none;
        }
  
        .camera__tools_buttons {
          display: flex;
          gap: 16px;
        }
  
        button {
          background-color: #10705b;
          color: white;
          border: none;
          padding: 10px 24px;
          border-radius: 20px;
          font-size: 1rem;
          transition: background-color 0.3s;
        }
  
        button:hover {
          background-color: rgb(24, 240, 182);
          cursor: pointer;
        }
  
        .camera__output {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
          margin-top: 20px;
          width: 100%;
          padding-inline: 16px;
        }
  
        .camera__output img {
          width: 100%;
          border-radius: 12px;
        }
  
        @media screen and (min-width: 600px) {
          .camera__output {
            grid-template-columns: repeat(2, 1fr);
          }
        }
  
        @media screen and (min-width: 1000px) {
          .camera__output {
            grid-template-columns: repeat(3, 1fr);
          }
        }
  
        #map {
          width: 100%;
          height: 400px;
          border-radius: 12px;
        }
  
        .transition-container {
          transition: transform 0.5s ease, opacity 0.5s ease;
          transform: translateX(0);
          opacity: 1;
        }
  
        .transition-container-leaving {
          transform: translateX(-100%);
          opacity: 0;
        }
      </style>
  
       <main class="main-content transition-container" id="main-content">
          <div class="page-wrapper">
            <article class="section section--dark">
              <h2>Input Kamera</h2>
              <div class="camera">
                <video id="camera-video" class="camera__video">Video stream not available.</video>
                <canvas id="camera-canvas" class="camera__canvas"></canvas>
                <div class="camera__tools_buttons">
                  <button id="camera-take-button" type="button">Ambil Gambar</button>
                  <input type="file" id="file-input" accept="image/*" style="display: none;" />
                  <button id="file-select-button" type="button">Pilih Gambar</button>
                </div>
              </div>
            </article>

            <article class="section section--green">
              <h2>Output Kamera</h2>
              <ul id="camera-list-output" class="camera__output"></ul>
              <div class="camera">
                <button id="upload-button" type="button">Upload Story</button>
              </div>
            </article>

            <article class="section section--dark">
              <h2>Pilih Lokasi di Peta</h2>
              <div id="map"></div>
              <p id="map-coordinates">Klik peta untuk mendapatkan koordinat.</p>
              <button id="refresh-location-button" type="button">📍 Perbarui Lokasi</button>
            </article>
          </div>
        </main>
      `;
  }

  destroy() {
    if (this.currentStream) {
      this.currentStream.getTracks().forEach((track) => track.stop());
      const cameraVideo = document.getElementById("camera-video");
      if (cameraVideo) {
        cameraVideo.srcObject = null;
      }
    }
  }

  async getStream() {
    try {
      this.currentStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: this.width }, height: { ideal: this.height } },
      });
      return this.currentStream;
    } catch (error) {
      console.error("Error getting stream:", error);
    }
  }

  stopCameraStream() {
    if (this.currentStream) {
      this.currentStream.getTracks().forEach((track) => track.stop());
      const cameraVideo = document.getElementById("camera-video");
      if (cameraVideo) cameraVideo.srcObject = null;
    }
  }

  cameraLaunch(stream, cameraVideo) {
    cameraVideo.srcObject = stream;
    cameraVideo.play();
  }

  cameraTakePicture(cameraCanvas, cameraVideo) {
    const context = cameraCanvas.getContext("2d");
    cameraCanvas.width = this.width;
    cameraCanvas.height = this.height;
    context.translate(cameraCanvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(cameraVideo, 0, 0, this.width, this.height);
    context.setTransform(1, 0, 0, 1, 0, 0);
    return cameraCanvas.toDataURL("image/png");
  }

  populateTakenPicture(cameraOutputList, image, lat, lon) {
    const imageItem = document.createElement("div");
    imageItem.className = "image-item";
    imageItem.style.position = "relative";

    const img = document.createElement("img");
    img.src = image;
    img.className = "preview-img";
    img.alt = "Captured Image";
    img.style.maxWidth = "200px";
    img.style.margin = "10px";

    const deleteBtn = document.createElement("button");
    deleteBtn.innerText = "❌";
    deleteBtn.className = "delete-button";
    deleteBtn.style.position = "absolute";
    deleteBtn.style.top = "5px";
    deleteBtn.style.right = "5px";

    deleteBtn.addEventListener("click", () => {
      imageItem.remove();
    });

    const p = document.createElement("p");
    p.innerText = `Latitude: ${lat}, Longitude: ${lon}`;

    imageItem.appendChild(img);
    imageItem.appendChild(deleteBtn);
    imageItem.appendChild(p);
    cameraOutputList.appendChild(imageItem);
  }

  async afterRender() {
    const cameraVideo = document.getElementById("camera-video");
    const cameraCanvas = document.getElementById("camera-canvas");
    const cameraTakeButton = document.getElementById("camera-take-button");
    const cameraOutputList = document.getElementById("camera-list-output");
    const fileInput = document.getElementById("file-input");
    const fileSelectButton = document.getElementById("file-select-button");
    const uploadButton = document.getElementById("upload-button");
    const refreshLocationButton = document.getElementById("refresh-location-button");
    const mapCoordinates = document.getElementById("map-coordinates");

    cameraVideo.addEventListener("canplay", () => {
      if (this.streaming) return;
      cameraVideo.setAttribute("width", this.width);
      cameraVideo.setAttribute("height", this.height);
      cameraCanvas.setAttribute("width", this.width);
      cameraCanvas.setAttribute("height", this.height);
      this.streaming = true;
    });

    try {
      const stream = await this.getStream();
      this.cameraLaunch(stream, cameraVideo);
    } catch (error) {
      console.error("Error starting camera:", error);
    }

    cameraTakeButton.addEventListener("click", () => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          const image = this.cameraTakePicture(cameraCanvas, cameraVideo);
          this.selectedImageBase64 = image;
          this.latestLat = lat;
          this.latestLon = lon;
          this.populateTakenPicture(cameraOutputList, image, lat, lon);
          this.stopCameraStream();

          if (this.myMap) {
            L.marker([lat, lon])
              .addTo(this.myMap)
              .bindPopup(`Gambar diambil di sini.<br>Lat: ${lat}<br>Lon: ${lon}`)
              .openPopup();
            this.myMap.setView([lat, lon], 15);
          }
        },
        (error) => {
          alert("Gagal mendapatkan lokasi: " + error.message);
        }
      );
    });

    

    fileSelectButton.addEventListener("click", () => {
      fileInput.click();
    });

    fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) return;

  // Dapatkan lokasi saat ini
  const coords = await this.getCurrentPosition?.();
  const lat = coords?.latitude ?? "-";
  const lon = coords?.longitude ?? "-";

  // Buat FileReader SETELAH dapat lokasi
  const reader = new FileReader();

  reader.onloadend = () => {
    const base64 = reader.result;

    // Simpan data agar bisa di-upload
    this.selectedImageBase64 = base64;
    this.latestLat = lat;
    this.latestLon = lon;

    // Tampilkan gambar ke layar
    this.populateTakenPicture(cameraOutputList, base64, lat, lon);
  };

  reader.readAsDataURL(file);
});


    uploadButton.addEventListener("click", () => {
      if (!this.selectedImageBase64 || !this.latestLat || !this.latestLon) {
        alert("Gambar dan lokasi harus tersedia!");
        return;
      }

      const description = prompt("Masukkan deskripsi:");
      if (!description) {
        alert("Deskripsi tidak boleh kosong.");
        return;
      }

      try {
        const stories = JSON.parse(localStorage.getItem("stories") || "[]");
        const userAccount = JSON.parse(localStorage.getItem("userAccount"));

        const newStory = {
          id: crypto.randomUUID().slice(0, 21),
          name: userAccount.nama,
          image: this.selectedImageBase64,
          description,
          lat: this.latestLat,
          lon: this.latestLon,
          createdAt: new Date().toISOString(),
        };

        stories.push(newStory);
        localStorage.setItem("stories", JSON.stringify(stories));
        alert("Story berhasil disimpan secara lokal!");
      } catch (error) {
        console.error(error);
        alert("Gagal upload story: " + error.message);
      }
    });

    try {
      this.myMap = L.map("map").setView([-6.2088, 106.8456], 10);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(this.myMap);

      this.myMap.on("click", (event) => {
        const lat = event.latlng.lat;
        const lon = event.latlng.lng;
        mapCoordinates.textContent = `Latitude: ${lat}, Longitude: ${lon}`;
      });
    } catch (error) {
      console.error("Gagal memuat peta:", error);
    }

    refreshLocationButton.addEventListener("click", () => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          this.latestLat = lat;
          this.latestLon = lon;

          if (this.myMap) {
            if (this.activeMarker) {
              this.myMap.removeLayer(this.activeMarker);
            }
            this.activeMarker = L.marker([lat, lon])
              .addTo(this.myMap)
              .bindPopup(`📍 Lokasi diperbarui di sini<br>Lat: ${lat}<br>Lon: ${lon}`)
              .openPopup();
            this.myMap.setView([lat, lon], 15);
          }

          alert(`Lokasi diperbarui!\nLat: ${lat}\nLon: ${lon}`);
        },
        (error) => {
          alert("Gagal memperbarui lokasi: " + error.message);
        }
      );
    });
  }
}
