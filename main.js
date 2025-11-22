// --- Global State ---
let state = {
    mouseX: 0, mouseY: 0,
    currentX: 0, currentY: 0,
    isPoly: false,
    isOpening: false,
    isEditing: false
};

// --- DOM Elements ---
const tiltContainer = document.getElementById('tilt');
const bounceContainer = document.getElementById('bounce');
const glareLayer = document.getElementById('glare');
const cardName = document.getElementById('cardName');
const cardBadge = document.getElementById('cardBadge');
const cardDesc = document.getElementById('cardDesc');
const cardArtwork = document.getElementById('cardArtwork');
const imageEditOverlay = document.getElementById('imageEditOverlay');
const imageUpload = document.getElementById('imageUpload');
const editButton = document.getElementById('editButton');

// --- Utility: Linear Interpolation ---
const lerp = (start, end, factor) => start + (end - start) * factor;

// --- 1. Physics & Tilt Animation (Lerp) ---
document.addEventListener('mousemove', (e) => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    state.mouseX = (e.clientX - w / 2) / (w / 2);
    state.mouseY = (e.clientY - h / 2) / (h / 2);
    
    // Glare is immediate
    const glareX = 50 + (state.mouseX * 40);
    const glareY = 50 + (state.mouseY * 40);
    glareLayer.style.backgroundPosition = `${glareX}% ${glareY}%`;
    if (!state.isEditing) {
        glareLayer.style.opacity = 0.4 + Math.abs(state.mouseX) * 0.4;
    }
});

function animate() {
    if (!state.isEditing) {
        // Lerp for smooth tilt
        state.currentX = lerp(state.currentX, state.mouseX, 0.08);
        state.currentY = lerp(state.currentY, state.mouseY, 0.08);

        const rotX = -state.currentY * 15;
        const rotY = state.currentX * 15;

        tiltContainer.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    } else {
        // Edit Mode: Snap to zero rotation
        state.currentX = 0;
        state.currentY = 0;
        tiltContainer.style.transform = `rotateX(0deg) rotateY(0deg)`;
        glareLayer.style.opacity = 0;
    }
    requestAnimationFrame(animate);
}
animate();

// --- 2. Interaction: Click Bounce ---
bounceContainer.addEventListener('mousedown', (e) => {
    if (state.isOpening || state.isEditing) return;

    // Reflow Trigger for Animation Reset
    bounceContainer.classList.remove('is-bouncing');
    void bounceContainer.offsetWidth; 
    bounceContainer.classList.add('is-bouncing');
});

// --- 3. Interaction: Open Pack (Reveal) ---
function openPack() {
    if (state.isOpening || state.isEditing) return;
    state.isOpening = true;
    
    tiltContainer.classList.add('is-revealing');
    
    setTimeout(() => {
        state.isPoly = !state.isPoly;
        if(state.isPoly) tiltContainer.classList.add('is-polychrome');
        else tiltContainer.classList.remove('is-polychrome');
    }, 250);

    setTimeout(() => {
        tiltContainer.classList.remove('is-revealing');
        state.isOpening = false;
    }, 750);
}

// --- 4. Interaction: Edit Mode ---
function toggleEditMode() {
    state.isEditing = !state.isEditing;

    if (state.isEditing) {
        editButton.textContent = '✅ 적용하기';
        editButton.classList.replace('btn-edit', 'btn-apply');
        document.body.classList.add('is-editing');
        
        cardName.contentEditable = true;
        cardBadge.contentEditable = true;
        cardDesc.contentEditable = true;

        imageEditOverlay.style.opacity = '0.9';
        imageEditOverlay.style.pointerEvents = 'auto';
    } else {
        editButton.textContent = '✏️ 카드 수정';
        editButton.classList.replace('btn-apply', 'btn-edit');
        document.body.classList.remove('is-editing');

        cardName.contentEditable = false;
        cardBadge.contentEditable = false;
        cardDesc.contentEditable = false;

        imageEditOverlay.style.opacity = '0';
        imageEditOverlay.style.pointerEvents = 'none';
    }
}

// Image change logic
imageEditOverlay.addEventListener('click', () => {
    imageUpload.click();
});

imageUpload.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            cardArtwork.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
});