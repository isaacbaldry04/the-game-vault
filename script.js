
// Select DOM elements used throughout the website
const gameLibrary = document.querySelector(".game-library-container");
const searchInput = document.querySelector("#game-search-input");
const genreButtons = document.querySelectorAll(".genre-filters button");
const reviewModal = document.querySelector("#game-review-modal");
const modalTitle = document.querySelector(".modal-review-title");
const closeButton = document.querySelector(".close-review");
const readMoreButton = document.querySelector(".read-more");
const reviewDescription = document.querySelector(".review-description");
const modalGenre = document.querySelector(".modal-genre");
const modalRating = document.querySelector(".modal-rating");
const strengthsList = document.querySelector(".review-strengths ul");
const weaknessesList = document.querySelector(".review-weaknesses ul");
const gameLink = document.querySelector(".game-link");


// Game library rendering

// Dynamically generate game cards using the provided array of games
function renderGames(gamesToDisplay) {
    gameLibrary.innerHTML = "";

    // Display a message if no games match the search or selected genre
    if (gamesToDisplay.length === 0) {
        gameLibrary.innerHTML = '<p class="no-results">No games found matching your criteria.</p>';
        return;
    }

    for (let i = 0; i < gamesToDisplay.length; i++) {
        const gameCard = document.createElement("article");
        gameCard.classList.add("game-card");
        gameCard.id = gamesToDisplay[i].id.replaceAll("-", "_");

        const gameImage = document.createElement("img");
        gameImage.src = gamesToDisplay[i].coverImage;
        gameImage.alt = `${gamesToDisplay[i].title} cover art`;
        gameCard.appendChild(gameImage);

        const gameCardContent = document.createElement("div");
        gameCardContent.classList.add("game-card-content");
        gameCard.appendChild(gameCardContent);

        const gameTitle = document.createElement("h3");
        gameTitle.textContent = (gamesToDisplay[i].title);
        gameCardContent.appendChild(gameTitle);

        const gameCardInfo = document.createElement("div");
        gameCardInfo.classList.add("game-card-info");
        gameCardContent.appendChild(gameCardInfo);

        const gameGenre = document.createElement("p");
        gameGenre.textContent = gamesToDisplay[i].genre;
        gameCardInfo.appendChild(gameGenre);

        const gameRating = document.createElement("p");
        gameRating.innerHTML = `<span class="rating-star" aria-hidden="true">★</span>${gamesToDisplay[i].rating}/10`;
        gameCardInfo.appendChild(gameRating);

        // Associate the review button with its corresponding game
        const reviewButton = document.createElement("button");
        reviewButton.classList.add("read-review");
        reviewButton.textContent = "Read Review";
        reviewButton.dataset.game = gamesToDisplay[i].id;
        gameCardContent.appendChild(reviewButton);

        reviewButton.addEventListener("click", openReview);

        gameLibrary.appendChild(gameCard);
    }
}


// Search bar and genre filtering

let selectedGenre = "all";

// Update the selected genre and highlight the active filter button
genreButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectedGenre = button.dataset.genre;

        genreButtons.forEach(genreButton => {
            genreButton.classList.remove("active");
        });

        button.classList.add("active");

        filterGames();
    });
});

// Filter games using both the search term and selected genre
function filterGames() {
    const searchTerm = searchInput.value.toLowerCase();
    const filteredGames = games.filter(game =>
        game.title.toLowerCase().includes(searchTerm) &&
        (selectedGenre === "all" || game.genreSlug === selectedGenre)
    );

    renderGames(filteredGames);
}

// Register search and review modal event listeners
searchInput.addEventListener("input", filterGames);
closeButton.addEventListener("click", closeReview);
readMoreButton.addEventListener("click", toggleReview);


// Game review modal

// Find the selected game and populate the reusable review modal
function openReview(event) {
    const gameId = event.currentTarget.dataset.game;
    const selectedGame = games.find(game => game.id === gameId);
    const modalImage = reviewModal.querySelector("img");

    modalTitle.textContent = selectedGame.title;
    modalGenre.textContent = selectedGame.genre;
    modalRating.innerHTML = `<span class="rating-star" aria-hidden="true">★</span>${selectedGame.rating}/10`;
    modalImage.src = selectedGame.modalImage;
    modalImage.alt = `${selectedGame.title} cover art`;
    gameLink.href = selectedGame.storeUrl;

    // Reset the review description to its collapsed state
    reviewDescription.textContent = selectedGame.review;
    reviewDescription.classList.remove("expanded");
    readMoreButton.textContent = "Read More";


    // Populate the strengths list for the selected game
    strengthsList.innerHTML = "";
    for (let i = 0; i < selectedGame.strengths.length; i++) {
        let listItem = document.createElement("li");
        listItem.textContent = selectedGame.strengths[i];
        strengthsList.appendChild(listItem);
    }

    // Populate the weaknesses list for the selected game
    weaknessesList.innerHTML = "";
    for (let i = 0; i < selectedGame.weaknesses.length; i++) {
        let listItem = document.createElement("li");
        listItem.textContent = selectedGame.weaknesses[i];
        weaknessesList.appendChild(listItem);
    }

    // Open the modal and reset its scroll position
    reviewModal.showModal();
    reviewModal.scrollTop = 0;
}

function closeReview() {
    reviewModal.close();
}

// Expand or collapse the review description
function toggleReview() {
    reviewDescription.classList.toggle("expanded");

    if (reviewDescription.classList.contains("expanded")) {
        readMoreButton.textContent = "Read Less";
    } else {
        readMoreButton.textContent = "Read More";
    }
}


// Featured games carousel

const carouselTrack = document.querySelector(".carousel-track");
const prevButton = document.querySelector("#prev-button");
const nextButton = document.querySelector("#next-button");
let featuredGames = document.querySelectorAll(".featured-game");

// Clone featured games to create a seamless looping carousel
const firstClone = featuredGames[0].cloneNode(true);
const secondClone = featuredGames[1].cloneNode(true);
const secondToLastClone = featuredGames[featuredGames.length - 2].cloneNode(true);
const lastClone = featuredGames[featuredGames.length - 1].cloneNode(true);

carouselTrack.append(firstClone);
carouselTrack.append(secondClone);
carouselTrack.prepend(lastClone);
carouselTrack.prepend(secondToLastClone);

// Update the element collections to include the cloned games
featuredGames = document.querySelectorAll(".featured-game");
const featuredGameButtons = document.querySelectorAll(".featured-games-button");

// Allow both original and cloned featured games to open reviews
featuredGameButtons.forEach(button => {
    button.addEventListener("click", openReview);
});

// Reset the carousel position when a cloned game is reached
carouselTrack.addEventListener("transitionend", (event) => {
    // Ignore transition events originating from individual game cards
    if (event.target !== carouselTrack) {
        return;
    }

    // Move to the corresponding original card without a visible transition
    if (currentIndex === 1) {
        carouselTrack.classList.add("resetting");
        currentIndex = featuredGames.length - 3;
        updateCarousel();

        // Force a layout update before restoring transitions
        void carouselTrack.offsetWidth;
        carouselTrack.classList.remove("resetting");
    } else if (currentIndex === featuredGames.length - 2) {
        carouselTrack.classList.add("resetting");
        currentIndex = 2;
        updateCarousel();

        void carouselTrack.offsetWidth;
        carouselTrack.classList.remove("resetting");
    }

    isAnimating = false;
});

// Track the current carousel position and animation state
let currentIndex = 3;
let isAnimating = false;

// Move to the previous featured game
prevButton.addEventListener("click", () => {
    // Prevent additional movement while a transition is in progress
    if (isAnimating === true) {
        return;
    }

    isAnimating = true;
    currentIndex -= 1;

    updateCarousel();
});

// Move to the next featured game
nextButton.addEventListener("click", () => {
    if (isAnimating === true) {
        return;
    }

    isAnimating = true;
    currentIndex += 1;

    updateCarousel();
});

// Recalculate the carousel position when the viewport changes size
window.addEventListener("resize", updateCarousel);

// Update the active card, keyboard navigation, and carousel position
function updateCarousel() {
    featuredGames.forEach(featuredGame => {
        featuredGame.classList.remove("active");
        featuredGame.querySelector(".featured-games-button").tabIndex = -1;
    });

    // Only the active featured game is included in the keyboard tab order
    featuredGames[currentIndex].classList.add("active");
    featuredGames[currentIndex].querySelector(".featured-games-button").tabIndex = 0;

    // Calculate the horizontal offset using the current card width
    const cardWidth = featuredGames[0].offsetWidth;
    const offset = (3 - currentIndex) * cardWidth;
    carouselTrack.style.transform = `translateX(${offset}px)`;
}


// Game library data

// Each game object contains the information used by the game cards,
// genre filters, and review modal.
const games = [
    {
        id: "dragons-dogma-2",
        title: "Dragon's Dogma II",
        rating: 9,
        genre: "Action-Adventure RPG",
        genreSlug: "action-rpg",
        review: "Dragon's Dogma II captures the feeling of embarking on a genuine fantasy adventure really well. Its dynamic combat system, diverse vocations, and unique pawn mechanics make encounters feel exciting and unpredictable. Exploration often leads to memorable, unscripted experiences, giving each journey its own sense of identity. Although the limited enemy variety and underdeveloped narrative prevent the game from reaching its full potential, its immersive world and outstanding combat make it one of the most enjoyable fantasy RPGs available.",
        coverImage: "images/dragons_dogma_2.jpg",
        modalImage: "images/dragons_dogma_2_popup.jpg",
        storeUrl: "https://store.steampowered.com/app/2054970/Dragons_Dogma_2/",
        strengths: [
            "Engaging combat",
            "Rewarding exploration",
            "Unique pawn system"
        ],
        weaknesses: [
            "Limited enemy variety",
            "Level scaling issues",
            "Repetitive encounters"
        ]
    },

    {
        id: "enshrouded",
        title: "Enshrouded",
        rating: 8,
        genre: "Survival RPG",
        genreSlug: "survival-rpg",
        review: "Enshrouded combines survival mechanics with rewarding exploration and RPG-style character progression. Its incredibly flexible building system allows for a great deal of creativity, while its handcrafted world encourages players to discover hidden locations and valuable equipment. Although combat and enemy variety can feel somewhat limited, the combination of building, crafting, and adventuring makes for an enjoyable experience, particularly when playing with friends.",
        coverImage: "images/enshrouded.jpg",
        modalImage: "images/enshrouded_popup.jpg",
        storeUrl: "https://store.steampowered.com/app/1203620/Enshrouded/",
        strengths: [
            "Exceptional building system",
            "Rewarding exploration",
            "Enjoyable cooperative gameplay"
        ],
        weaknesses: [
            "Limited enemy variety",
            "Occasionally repetitive combat",
            "Resource gathering can become tedious"
        ]
    },

    {
        id: "monster-hunter-world",
        title: "Monster Hunter: World",
        rating: 9,
        genre: "Action RPG",
        genreSlug: "action-rpg",
        review: "Monster Hunter: World features an incredibly satisfying gameplay loop centered around hunting monsters, crafting equipment, and mastering different weapons. Each weapon offers a distinct playstyle, providing considerable depth to the combat system. The environments feel like living ecosystems rather than simply arenas for combat. Although the progression system can involve considerable grinding and the story is relatively unremarkable, the rewarding combat and sense of accomplishment make it an excellent action RPG.",
        coverImage: "images/monster_hunter_world.jpg",
        modalImage: "images/monster_hunter_world_popup.jpg",
        storeUrl: "https://store.steampowered.com/app/582010/Monster_Hunter_World/",
        strengths: [
            "Deep and rewarding combat system",
            "Excellent monster design and variety",
            "Satisfying equipment progression"
        ],
        weaknesses: [
            "Occasionally excessive grinding",
            "Complicated multiplayer quest system",
            "Unremarkable main storyline"
        ],
    },

    {
        id: "kingdom-come-deliverance",
        title: "Kingdom Come: Deliverance",
        rating: 9,
        genre: "Adventure RPG",
        genreSlug: "adventure-rpg",
        review: "Kingdom Come: Deliverance provides an incredibly immersive medieval experience. Its attention to historical detail, believable world, and emphasis on character progression make it stand out among other open-world RPGs. Beginning as an inexperienced peasant makes learning new skills and becoming more capable very rewarding. Although some of its mechanics can feel cumbersome, they contribute to an experience unlike most other RPGs.",
        coverImage: "images/kingdom_come_deliverance.jpg",
        modalImage: "images/kingdom_come_deliverance_popup.jpg",
        storeUrl: "https://store.steampowered.com/app/379430/Kingdom_Come_Deliverance/",
        strengths: [
            "Exceptional historical immersion",
            "Rewarding character progression",
            "Meaningful role-playing mechanics"
        ],
        weaknesses: [
            "Occasionally clunky combat",
            "Technical inconsistencies",
            "Restrictive saving system"
        ]
    },

    {
        id: "kingdom-come-deliverance-2",
        title: "Kingdom Come: Deliverance II",
        rating: 10,
        genre: "Adventure RPG",
        genreSlug: "adventure-rpg",
        review: "Kingdom Come: Deliverance II builds upon nearly everything that made the original so memorable. Its beautifully realized medieval world, engaging characters, and incredible attention to detail create an exceptional sense of immersion. The freedom to approach quests in different ways makes decisions feel meaningful, while refined gameplay mechanics make the experience more enjoyable. It is an outstanding example of what an open-world RPG can accomplish.",
        coverImage: "images/kingdom_come_deliverance_2.jpg",
        modalImage: "images/kingdom_come_deliverance_2_popup.jpg",
        storeUrl: "https://store.steampowered.com/app/1771300/Kingdom_Come_Deliverance_II/",
        strengths: [
            "Incredible historical authenticity",
            "Excellent storytelling and characters",
            "Immersive world and player agency"
        ],
        weaknesses: [
            "Steep initial learning curve",
            "Occasional technical issues",
            "Some deliberately slow-paced mechanics"
        ]
    },

    {
        id: "skyrim",
        title: "The Elder Scrolls V: Skyrim",
        rating: 10,
        genre: "Adventure RPG",
        genreSlug: "adventure-rpg",
        review: "Skyrim offers an incredible sense of freedom within a rich and atmospheric fantasy world. Its numerous quests, diverse locations, and flexible character progression allow players to approach the game in countless ways. The soundtrack and environmental design make simply wandering through the world an enjoyable experience. Although its combat mechanics have not aged very well and some dungeons feel repetitive, Skyrim remains an exceptionally memorable open-world RPG.",
        coverImage: "images/skyrim.jpg",
        modalImage: "images/skyrim_popup.jpg",
        storeUrl: "https://store.steampowered.com/app/489830/The_Elder_Scrolls_V_Skyrim_Special_Edition/",
        strengths: [
            "Immersive and atmospheric open world",
            "Freedom in character progression",
            "Beautiful soundtrack and environmental design"
        ],
        weaknesses: [
            "Dated combat mechanics",
            "Repetitive dungeon design",
            "Occasional bugs and technical issues"
        ],
    },

    {
        id: "god-of-war",
        title: "God of War (2018)",
        rating: 9,
        genre: "Action-Adventure",
        genreSlug: "action-adventure",
        review: "God of War delivers a compelling narrative centered around the relationship between Kratos and Atreus. Its transition to Norse mythology provides a fascinating setting, while its cinematic presentation and satisfying combat make the journey memorable. The Leviathan Axe is pretty damn fun to use. Although enemy variety and exploration could be improved, the game's storytelling, performances, and attention to detail make it an excellent action-adventure experience.",
        coverImage: "images/god_of_war.jpg",
        modalImage: "images/god_of_war_popup.jpg",
        storeUrl: "https://store.steampowered.com/app/1593500/God_of_War/",
        strengths: [
            "Excellent storytelling and character development",
            "Satisfying and impactful combat",
            "Outstanding cinematic presentation"
        ],
        weaknesses: [
            "Limited enemy and boss variety",
            "Occasionally repetitive puzzles",
            "Some restrictive exploration"
        ],
    },

    {
        id: "elden-ring",
        title: "Elden Ring",
        rating: 10,
        genre: "Action RPG",
        genreSlug: "action-rpg",
        review: "Elden Ring offers an extraordinary sense of discovery that few open-world games manage to achieve. Its beautifully designed environments encourage exploration without constantly directing the player toward objectives. The variety of weapons, abilities, and character builds allows for countless approaches to combat. Despite some repeated encounters, the combination of challenging gameplay, memorable locations, and artistic direction makes it an exceptional RPG.",
        coverImage: "images/elden_ring.jpg",
        modalImage: "images/elden_ring_popup.jpg",
        storeUrl: "https://store.steampowered.com/app/1245620/ELDEN_RING/",
        strengths: [
            "Exceptional open-world exploration",
            "Extensive build variety",
            "Outstanding artistic direction"
        ],
        weaknesses: [
            "Reused boss encounters",
            "Occasionally obscure quest progression",
            "Inconsistent difficulty between encounters"
        ]
    },

    {
        id: "dark-souls",
        title: "Dark Souls: Remastered",
        rating: 8,
        genre: "Action RPG",
        genreSlug: "action-rpg",
        review: "Dark Souls excels in its interconnected world design, mysterious atmosphere, and rewarding combat. Discovering shortcuts between previously explored areas creates a remarkable sense of progression. Its challenging gameplay encourages patience and careful decision-making. While certain areas feel less polished than others and some mechanics show their age, Dark Souls remains a memorable and influential RPG.",
        coverImage: "images/dark_souls.jpg",
        modalImage: "images/dark_souls_popup.jpg",
        storeUrl: "https://store.steampowered.com/app/570940/DARK_SOULS_REMASTERED/",
        strengths: [
            "Excellent interconnected world design",
            "Rewarding combat and progression",
            "Memorable atmosphere"
        ],
        weaknesses: [
            "Inconsistent late-game level design",
            "Occasionally awkward movement",
            "Some frustrating boss encounters"
        ]
    },

    {
        id: "dark-souls-2",
        title: "Dark Souls II",
        rating: 7,
        genre: "Action RPG",
        genreSlug: "action-rpg",
        review: "Dark Souls II introduces a number of interesting ideas and offers considerable freedom in character customization. Its variety of environments, weapons, and armor makes experimenting with different builds enjoyable. However, inconsistent enemy placement, less satisfying combat, and uneven boss quality detract from the overall experience. While it has its shortcomings compared to other entries in the series, it still offers a worthwhile adventure.",
        coverImage: "images/dark_souls_2.jpg",
        modalImage: "images/dark_souls_2_popup.jpg",
        storeUrl: "https://store.steampowered.com/app/335300/DARK_SOULS_II_Scholar_of_the_First_Sin/",
        strengths: [
            "Extensive character customization",
            "Variety of equipment and environments",
            "Interesting New Game Plus mechanics"
        ],
        weaknesses: [
            "Frustrating enemy placement",
            "Inconsistent boss quality",
            "Less responsive combat"
        ]
    },

    {
        id: "outward",
        title: "Outward",
        rating: 6,
        genre: "Survival RPG",
        genreSlug: "survival-rpg",
        review: "Outward introduces an interesting approach to the fantasy RPG genre through its emphasis on survival, preparation, and exploration. Unfortunately, its ambitious ideas are held back by clunky combat, tedious traversal, and a world that often feels empty. While the survival mechanics initially provide a refreshing challenge, they can eventually become more frustrating than rewarding. Cooperative gameplay makes the experience considerably more enjoyable, but the game's lack of polish and inconsistent execution prevent it from reaching its full potential.",
        coverImage: "images/outward.jpg",
        modalImage: "images/outward_popup.jpg",
        storeUrl: "https://store.steampowered.com/app/794260/Outward_Definitive_Edition/",
        strengths: [
            "Unique approach to survival and role-playing",
            "Enjoyable cooperative gameplay",
            "Interesting preparation and resource management mechanics"
        ],
        weaknesses: [
            "Clunky and unresponsive combat",
            "Tedious traversal through sparsely populated environments",
            "Frustrating mechanics and lack of polish"
        ],
    },

    {
        id: "deep-rock-galactic",
        title: "Deep Rock Galactic",
        rating: 8,
        genre: "Cooperative FPS",
        genreSlug: "action-shooter",
        review: "Deep Rock Galactic offers a refreshing cooperative experience built around exploration, resource gathering, and teamwork. Its four distinct character classes complement one another, encouraging players to work together throughout each mission. Procedurally generated caves help keep encounters unpredictable, while the game's humor gives it a charming personality. Although missions can become repetitive over time, it is very enjoyable with friends.",
        coverImage: "images/deep_rock_galactic.jpg",
        modalImage: "images/deep_rock_galactic_popup.jpg",
        storeUrl: "https://store.steampowered.com/app/548430/Deep_Rock_Galactic/",
        strengths: [
            "Excellent cooperative gameplay",
            "Distinct and complementary classes",
            "Procedurally generated environments"
        ],
        weaknesses: [
            "Repetitive mission objectives",
            "Occasionally grind-heavy progression",
            "Less engaging when playing alone"
        ]
    },

    {
        id: "warframe",
        title: "Warframe",
        rating: 6,
        genre: "Third-Person Looter Shooter",
        genreSlug: "action-shooter",
        review: "Warframe offers fluid movement, fast-paced combat, and an impressive amount of content for a free-to-play game. Its extensive customization provides plenty of opportunities to experiment with different weapons and abilities. However, the repetitive nature of its missions and heavy emphasis on grinding can make progression feel tedious. Despite its impressive mechanics and ambitious scope, I struggled to remain engaged long term.",
        coverImage: "images/warframe.jpg",
        modalImage: "images/warframe_popup.jpg",
        storeUrl: "https://store.steampowered.com/app/230410/Warframe/",
        strengths: [
            "Fluid and satisfying movement",
            "Extensive customization",
            "Generous amount of free content"
        ],
        weaknesses: [
            "Excessive grinding",
            "Repetitive gameplay loop",
            "Overwhelming progression systems"
        ]
    }
];


// Initialize the game library and featured carousel
renderGames(games);
updateCarousel();
