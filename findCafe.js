const PLACEHOLDER_IMG = "https://via.placeholder.com/250x150?text=No+Image";

function getLocation() {
    const cache = JSON.parse(localStorage.getItem('cachedLocation') || '{}');
    const now = Date.now();

    if (cache.timestamp && now - cache.timestamp < 10 * 60 * 1000) {
        useLocation(cache.lat, cache.lng);
    } else {
        navigator.geolocation.getCurrentPosition(pos => {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            localStorage.setItem('cachedLocation', JSON.stringify({ lat, lng, timestamp: now }));
            useLocation(lat, lng);
        }, () => alert("Location access failed"));
    }
}

async function useLocation(lat, lng) {
    const container = document.querySelector('.cards');
    container.innerHTML = '<p>Finding cafes nearby...</p>';

    try {
        const response = await fetch(`/.netlify/functions/cafes?lat=${lat}&lng=${lng}`);
        const data = await response.json();

        if (data.places && data.places.length > 0)
            displayCards(data.places);
        else
            container.innerHTML = '<p>No cafes found nearby</p>';
    } catch (e) {
        console.error("Error fetching API:", e);
        alert("Failed to find cafes");
    }
}

function displayCards(cafes) {
    const container = document.querySelector('.cards');
    container.innerHTML = '';

    cafes.forEach((cafe, i) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'swipe-wrapper';
        wrapper.style.zIndex = 200 - i;

        const photoName = cafe.photos?.[0]?.name;
        const imgUrl = photoName
            ? `/.netlify/functions/photo?name=${encodeURIComponent(photoName)}`
            : PLACEHOLDER_IMG;

        const cafeData = {
            name: cafe.displayName?.text || "Unnamed cafe",
            place_id: cafe.id,
            photo: imgUrl,
            rating: cafe.rating || "N/A",
        };

        const card = document.createElement('div');
        card.className = 'location-card';
        card.innerHTML = `
            <img src="${cafeData.photo}" alt="${cafeData.name}">
            <h3>${cafeData.name}</h3>
            <p>* Rating: ${cafeData.rating}</p>
            <p><small>Swipe right to save</small></p>
        `;

        wrapper.appendChild(card);
        container.appendChild(wrapper);

        const hammer = new Hammer(wrapper);

        hammer.on("swipeleft", () => {
            wrapper.style.transform = "translateX(-150%) rotate(-25deg)";
            wrapper.style.opacity = 0;
            setTimeout(() => wrapper.remove(), 100);
        });
        hammer.on("swiperight", () => {
            saveCafe(cafeData);
            wrapper.style.transform = "translateX(150%) rotate(25deg)";
            wrapper.style.opacity = 0;
            setTimeout(() => wrapper.remove(), 100);
        });
    });
}

function saveCafe(cafe) {
    const saved = JSON.parse(localStorage.getItem('savedCafes') || '[]');

    if (!saved.find(c => c.place_id === cafe.place_id)) {
        saved.push(cafe);
        localStorage.setItem('savedCafes', JSON.stringify(saved));
        alert(`Saved ${cafe.name}!`);
    } else {
        alert(`${cafe.name} is already saved`);
    }
}

function showSaved() {
    const container = document.querySelector('.cards');
    container.innerHTML = '';
    const savedCafes = JSON.parse(localStorage.getItem('savedCafes') || '[]');

    if (savedCafes.length === 0) {
        container.innerHTML = '<p>No saved cafes yet.</p>';
        return;
    }

    savedCafes.forEach(cafe => {
        const card = document.createElement('div');
        card.className = 'location-card';
        card.innerHTML = `
            <img src="${cafe.photo}" alt="${cafe.name}">
            <h3>${cafe.name}</h3>
            <p>* Rating: ${cafe.rating}</p>
        `;
        container.appendChild(card);
    });
}