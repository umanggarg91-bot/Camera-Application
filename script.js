const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const captureBtn = document.getElementById("captureBtn");
const cameraOverlay = document.getElementById("cameraOverlay");
const cameraStatus = document.getElementById("cameraStatus");

const cameraSection = document.getElementById("cameraSection");
const gallerySection = document.getElementById("gallerySection");
const galleryGrid = document.getElementById("galleryGrid");
const emptyGallery = document.getElementById("emptyGallery");

let stream = null;
let facingMode = "user";
let photos = JSON.parse(localStorage.getItem("unitedCameraPhotos") || "[]");

async function startCamera() {
    try {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }

        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: facingMode,
                width: { ideal: 1920 },
                height: { ideal: 1080 }
            },
            audio: false
        });

        video.srcObject = stream;
        cameraOverlay.classList.add("hidden");
        cameraStatus.textContent = "Camera connected successfully";

    } catch (error) {
        cameraOverlay.classList.remove("hidden");
        cameraOverlay.innerHTML = "<p>Camera access denied or unavailable</p>";
        cameraStatus.textContent = error.message;
    }
}

captureBtn.addEventListener("click", () => {
    if (!stream || !video.videoWidth) {
        cameraStatus.textContent = "Camera is not ready";
        return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const image = canvas.toDataURL("image/jpeg", 0.9);

    const photo = {
        id: Date.now(),
        image: image,
        date: new Date().toLocaleString()
    };

    photos.unshift(photo);

    try {
        localStorage.setItem("unitedCameraPhotos", JSON.stringify(photos));
        cameraStatus.textContent = "Photo captured successfully!";
        renderGallery();
    } catch (error) {
        photos.shift();
        cameraStatus.textContent = "Storage full. Delete some photos and try again.";
    }
});

function renderGallery() {
    galleryGrid.innerHTML = "";

    emptyGallery.style.display = photos.length ? "none" : "block";

    photos.forEach(photo => {
        const card = document.createElement("div");
        card.className = "photo-card";

        const img = document.createElement("img");
        img.src = photo.image;
        img.alt = "Captured photo";

        const info = document.createElement("div");
        info.className = "photo-info";

        const date = document.createElement("p");
        date.textContent = photo.date;

        const actions = document.createElement("div");
        actions.className = "photo-actions";

        const download = document.createElement("button");
        download.className = "download-btn";
        download.textContent = "Download";

        download.addEventListener("click", () => {
            const link = document.createElement("a");
            link.href = photo.image;
            link.download = `UnitedCamera_${photo.id}.jpg`;
            link.click();
        });

        const remove = document.createElement("button");
        remove.className = "delete-btn";
        remove.textContent = "Delete";

        remove.addEventListener("click", () => {
            photos = photos.filter(item => item.id !== photo.id);
            localStorage.setItem("unitedCameraPhotos", JSON.stringify(photos));
            renderGallery();
        });

        actions.append(download, remove);
        info.append(date, actions);
        card.append(img, info);

        galleryGrid.appendChild(card);
    });
}

function showGallery() {
    cameraSection.style.display = "none";
    gallerySection.style.display = "block";
    renderGallery();
}

function showCamera() {
    gallerySection.style.display = "none";
    cameraSection.style.display = "block";
    startCamera();
}

document.getElementById("galleryToggle").addEventListener("click", showGallery);
document.getElementById("openGallery").addEventListener("click", showGallery);
document.getElementById("backCamera").addEventListener("click", showCamera);
document.getElementById("startCamera").addEventListener("click", showCamera);

document.getElementById("switchCamera").addEventListener("click", async () => {
    facingMode = facingMode === "user" ? "environment" : "user";
    await startCamera();
});

renderGallery();
startCamera();