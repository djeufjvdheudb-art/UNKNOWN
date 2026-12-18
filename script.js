
const STORAGE_KEYS = {
  profile: "unknownGamingProfile",
  favourites: "unknownGamingFavourites"
};

const defaultProfile = {
  name: "Guest Gamer",
  username: "gamer",
  bio: "Welcome to my gaming profile!"
};

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error("Could not read saved data:", error);
    return fallback;
  }
}

function saveStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    alert("Browser storage is unavailable. Please check your browser settings.");
    console.error(error);
  }
}

let profile = readStorage(STORAGE_KEYS.profile, defaultProfile);
let favourites = readStorage(STORAGE_KEYS.favourites, []);

if (!Array.isArray(favourites)) {
  favourites = [];
}

const gameCards = [...document.querySelectorAll(".game-card")];

// Loading screen
window.addEventListener("load", () => {
  setTimeout(() => {
    document.getElementById("loader").classList.add("hide");
  }, 800);
});

// Mobile menu
document.getElementById("menuBtn").addEventListener("click", () => {
  document.getElementById("nav").classList.toggle("open");
});

document.querySelectorAll("nav a").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("nav").classList.remove("open");
  });
});

// Profile display
function updateProfile() {
  document.getElementById("profileName").textContent = profile.name;
  document.getElementById("profileUsername").textContent =
    "@" + profile.username.replace(/^@/, "");

  document.getElementById("profileBio").textContent = profile.bio;
  document.getElementById("avatar").textContent =
    (profile.name.trim().charAt(0) || "G").toUpperCase();

  document.getElementById("nameInput").value = profile.name;
  document.getElementById("usernameInput").value = profile.username;
  document.getElementById("bioInput").value = profile.bio;
}

// Profile modal
const profileModal = document.getElementById("profileModal");

document.getElementById("editProfileBtn").addEventListener("click", () => {
  updateProfile();
  profileModal.classList.add("show");
});

document.getElementById("closeModal").addEventListener("click", () => {
  profileModal.classList.remove("show");
});

profileModal.addEventListener("click", event => {
  if (event.target === profileModal) {
    profileModal.classList.remove("show");
  }
});

// Save profile
document.getElementById("saveProfileBtn").addEventListener("click", () => {
  const name = document.getElementById("nameInput").value.trim();
  const username = document.getElementById("usernameInput").value
    .trim()
    .replace(/^@+/, "")
    .replace(/\s+/g, "");

  const bio = document.getElementById("bioInput").value.trim();

  if (!name || !username) {
    alert("Please enter your name and username.");
    return;
  }

  profile = {
    name,
    username,
    bio: bio || "Welcome to my gaming profile!"
  };

  saveStorage(STORAGE_KEYS.profile, profile);
  updateProfile();
  profileModal.classList.remove("show");

  alert("Profile saved successfully!");
});

// Favourite games
function updateFavourites() {
  const favouriteList = document.getElementById("favouriteList");

  favouriteList.innerHTML = "";

  gameCards.forEach(card => {
    const gameName = card.dataset.name;
    const button = card.querySelector(".fav-btn");
    const isFavourite = favourites.includes(gameName);

    button.classList.toggle("selected", isFavourite);
    button.textContent = isFavourite
      ? "♥ Added to Favourite"
      : "♡ Add Favourite";
  });

  if (favourites.length === 0) {
    favouriteList.innerHTML =
      '<p class="empty-message">No favourite games yet. Add some!</p>';
  } else {
    favourites.forEach(gameName => {
      const item = document.createElement("div");
      item.className = "favourite-item";

      const name = document.createElement("span");
      name.textContent = "🎮 " + gameName;

      const removeButton = document.createElement("button");
      removeButton.className = "remove-fav";
      removeButton.textContent = "REMOVE";

      removeButton.addEventListener("click", () => {
        removeFavourite(gameName);
      });

      item.append(name, removeButton);
      favouriteList.appendChild(item);
    });
  }

  document.getElementById("totalFavs").textContent = favourites.length;
  document.getElementById("dashboardFavCount").textContent = favourites.length;
}

function toggleFavourite(gameName) {
  if (favourites.includes(gameName)) {
    favourites = favourites.filter(game => game !== gameName);
  } else {
    favourites.push(gameName);
  }

  saveStorage(STORAGE_KEYS.favourites, favourites);
  updateFavourites();
}

function removeFavourite(gameName) {
  favourites = favourites.filter(game => game !== gameName);
  saveStorage(STORAGE_KEYS.favourites, favourites);
  updateFavourites();
}

// Favourite button events
document.querySelectorAll(".fav-btn").forEach(button => {
  button.addEventListener("click", () => {
    toggleFavourite(button.dataset.game);
  });
});

// Search games
const searchInput = document.getElementById("searchInput");
let activeCategory = "all";

function filterGames() {
  const searchText = searchInput.value.toLowerCase().trim();
  let visibleCount = 0;

  gameCards.forEach(card => {
    const gameName = card.dataset.name.toLowerCase();
    const category = card.dataset.category;

    const matchesSearch = gameName.includes(searchText);
    const matchesCategory =
      activeCategory === "all" || category === activeCategory;

    const show = matchesSearch && matchesCategory;

    card.style.display = show ? "" : "none";

    if (show) visibleCount++;
  });

  document.getElementById("noGames").hidden = visibleCount !== 0;
}

searchInput.addEventListener("input", filterGames);

// Category buttons
document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");
    activeCategory = button.dataset.category;
    filterGames();
  });
});

// 3D mouse card effect
gameCards.forEach(card => {
  card.addEventListener("mousemove", event => {
    const rect = card.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const rotateY = ((x / rect.width) - 0.5) * 10;
    const rotateX = ((y / rect.height) - 0.5) * -10;

    card.style.transform =
      `perspective(700px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

// Total games
document.getElementById("totalGames").textContent = gameCards.length;

// Initial page setup
updateProfile();
updateFavourites();










