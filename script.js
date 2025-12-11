let allMovies =
	JSON.parse(localStorage.getItem("allMovies"))?.map((obj) =>
		Object.assign(new Movie(), obj)
	) || [];
let userWatchHistories = JSON.parse(localStorage.getItem("userWatchHistories")) || {};

function Movie(title, genre, duration, suggestedBy) {
	this.title = title;
	this.genre = genre;
	this.duration = duration;
	this.suggestedBy = suggestedBy;
	this.votes = [];
	this.platforms = [];
}

Movie.prototype.upvote = function (userName) {
	if (!this.votes.includes(userName)) {
		this.votes.push(userName);
	}
};

Movie.prototype.downvote = function (userName) {
	let index = this.votes.indexOf(userName);
	if (index >= 0) {
		this.votes.splice(index, 1);
	}
};
Movie.prototype.getVoteCount = function () {
	return this.votes.length;
};

Movie.prototype.hasUserVoted = function (username) {
	return this.votes.includes(username);
};

class User {
	constructor(userName) {
		this.userName = userName;
		this.favouriteGenres = [];
		this.watchHistory = [];
	}
	#password = 1111;

	get password() {
		return this.#password;
	}
	set password(value) {
		this.#password = value;
	}

	suggestMovie(title, genre, duration) {
		return new Movie(title, genre, duration, this.userName);
	}
	addToWatchHistory(title) {
		this.watchHistory.push(title);
	}
}

const loginBtn = document.querySelector("#login-btn");
loginBtn.addEventListener("click", (e) => {
	e.preventDefault();
	const userNameInput = document.querySelector("#username-input");
	let userName = userNameInput.value;
	sessionStorage.setItem("user", userName);
	userNameInput.value = "";
	const currentUser = document.querySelector("#current-user");
	currentUser.textContent = sessionStorage.getItem("user");
});
const currentUser = document.querySelector("#current-user");
currentUser.textContent = sessionStorage.getItem("user");

const suggestMovieBtn = document.querySelector("#movie-form button[type=submit]");
suggestMovieBtn.addEventListener("click", (e) => {
	e.preventDefault();
	let currentUser = sessionStorage.getItem("user");
	if (!currentUser) {
		alert("please login first to perform actions");
		return;
	}
	let movieTitle = document.querySelector("#movie-title");
	let movieGenre = document.querySelector("#movie-genre");
	let movieDuration = document.querySelector("#movie-duration");
	let platforms = document.querySelectorAll(".platforms [type=checkbox]:checked");
	let releaseYear = document.querySelector("#movie-year");
	let suggestedBy = sessionStorage.getItem("user");

	if (!movieTitle.value.trim()) {
		alert("Movie title required");
		return;
	}
	if (!movieGenre.value) {
		alert("Movie genre required");
		return;
	}
	if (parseInt(movieDuration.value) <= 0) {
		alert("Duration must be > 0");
		return;
	}
	if (platforms.length === 0) {
		alert("Select at least one platform");
		return;
	}
	const year = parseInt(releaseYear.value);
	if (year < 1994 || year > 2024) {
		alert("Release year must be between 1994-2024");
		return;
	}

	const movie = new Movie(
		movieTitle.value,
		movieGenre.value,
		movieDuration.value,
		suggestedBy
	);
	movie.platforms = Array.from(platforms).map((p) => p.value);
	allMovies.push(movie);
	localStorage.setItem("allMovies", JSON.stringify(allMovies));
	createMovieCard();

	document.querySelector("#movie-form").reset();
});

function createMovieCard() {
	const movieContainer = document.querySelector("#movies-container");
	movieContainer.innerHTML = "";
	let currentUser = sessionStorage.getItem("user");
	const watchedTitles = userWatchHistories[currentUser] || [];
	for (let ele of allMovies) {
		if (watchedTitles.includes(ele.title)) continue;
		const movieCard = document.createElement("div");
		movieCard.classList.add("movie-card");
		movieCard.dataset.title = ele.title;

		if (currentUser && ele.hasUserVoted(currentUser)) {
			movieCard.classList.add("voted");
		}
		movieCard.innerHTML = `
			<div>
				<h3>${ele.title}</h3>
				<p>Genre: ${ele.genre}</p>
				<p>Duration: ${ele.duration} mins</p>
				<p>Suggested by: ${ele.suggestedBy}</p>
				<p>Votes: <span class="vote-count">${ele.getVoteCount()}</span></p>
			</div>

			<div>
				<button class="upvote">👍 Upvote</button>
				<button class="downvote">👎 Downvote</button>
				<button class="watch">▶️ Watch Now</button>
			</div>
		`;

		movieContainer.appendChild(movieCard);
	}
}

createMovieCard();

const movieContainer = document.querySelector(".movies-container");
movieContainer.addEventListener("click", (e) => {
	let currentUser = sessionStorage.getItem("user");
	if (!currentUser) {
		alert("please login first to perform actions");
		return;
	}

	const card = e.target.closest(".movie-card");
	if (!card) return;

	const movieTitle = card.dataset.title;
	const movie = allMovies.find((m) => m.title === movieTitle);
	if (!movie) return;

	if (e.target.tagName === "BUTTON") {
		if (e.target.classList.contains("upvote")) {
			movie.upvote(currentUser);
		} else if (e.target.classList.contains("downvote")) {
			movie.downvote(currentUser);
		} else if (e.target.classList.contains("watch")) {
			const user = sessionStorage.getItem("user");

			if (!userWatchHistories[user]) {
				userWatchHistories[user] = [];
			}

			if (!userWatchHistories[user].includes(movie.title)) {
				userWatchHistories[user].push(movie.title);
				localStorage.setItem(
					"userWatchHistories",
					JSON.stringify(userWatchHistories)
				);
				alert(`${movie.title} added to your watch history`);
				createWatchHistory();
			} else {
				alert(`${movie.title} is already in your watch history`);
			}
		}

		localStorage.setItem("allMovies", JSON.stringify(allMovies));
		allMovies = allMovies.map((obj) => Object.assign(new Movie(), obj));
		createMovieCard();
	}
});
createWatchHistory();

function filteredMovieCards(value) {
	const movieContainer = document.querySelector("#movies-container");
	movieContainer.innerHTML = "";

	const currentUser = sessionStorage.getItem("user");
	const watchedTitles = userWatchHistories[currentUser] || [];

	let filteredMovie = [...allMovies];
	if (value != "") {
		filteredMovie = allMovies.filter((ele) => ele.genre == value);
	}

	filteredMovie = filteredMovie.filter((ele) => !watchedTitles.includes(ele.title));
	for (let ele of filteredMovie) {
		const movieCard = document.createElement("div");
		movieCard.classList.add("movie-card");
		movieCard.dataset.title = ele.title;
		movieCard.innerHTML = `<div><h3>${ele.title}</h3>
							<p>Genre:${ele.genre}</p>
							<p>Duration: ${ele.duration} mins</p>
							<p>Suggested by: ${ele.suggestedBy}</p>
							<p>Votes: <span class="vote-count">${ele.getVoteCount()}</span></p>
							</div><div>
							<button class="upvote">👍 Upvote</button>
							<button class="downvote">👎 Downvote</button>
							<button class="watch">▶️ Watch Now</button>
							</div>
						`;
		if (currentUser && ele.hasUserVoted(currentUser)) {
			movieCard.classList.add("voted");
		}
		movieContainer.appendChild(movieCard);
	}
}
function createWatchHistory() {
	const watchContainer = document.querySelector("#watched-container");
	const totalWatchedEl = document.querySelector("#total-watched");
	const favoriteGenreEl = document.querySelector("#favorite-genre");

	watchContainer.innerHTML = "";

	const currentUser = sessionStorage.getItem("user");
	if (!currentUser || !userWatchHistories[currentUser]) {
		totalWatchedEl.textContent = 0;
		favoriteGenreEl.textContent = "-";
		return;
	}

	const watchedTitles = userWatchHistories[currentUser];
	let genreCount = {};

	for (let title of watchedTitles) {
		const movie = allMovies.find((m) => m.title === title) || {};

		if (movie.genre) {
			genreCount[movie.genre] = (genreCount[movie.genre] || 0) + 1;
		}

		const movieCard = document.createElement("div");
		movieCard.classList.add("movie-card");
		movieCard.innerHTML = `
			<div>
				<h3>${movie.title || title}</h3>
				<p>Genre: ${movie.genre}</p>
				<p>Duration: ${movie.duration} mins</p>
				<p>Suggested by: ${movie.suggestedBy}</p>
			</div>
		`;

		watchContainer.appendChild(movieCard);
	}

	totalWatchedEl.textContent = watchedTitles.length;

	let favoriteGenre = "-";
	let maxCount = 0;
	for (let g in genreCount) {
		if (genreCount[g] > maxCount) {
			maxCount = genreCount[g];
			favoriteGenre = g;
		}
	}
	favoriteGenreEl.textContent = favoriteGenre;
}

const genereFilter = document.querySelector("#filter-genre");
genereFilter.addEventListener("change", (e) => {
	filteredMovieCards(e.target.value);
});

const searchInput = document.getElementById("search-title");
const sortButtons = document.querySelector(".sort-buttons");

sortButtons.addEventListener("click", (e) => {
	if (!e.target.dataset.sort) return;

	const type = e.target.dataset.sort;
	let sorted = [...allMovies];

	if (type === "votes") {
		sorted.sort((a, b) => b.votes.length - a.votes.length);
	} else if (type === "duration") {
		sorted.sort((a, b) => a.duration - b.duration);
	} else if (type === "recent") {
		sorted.sort((a, b) => b.year - a.year);
	}

	let currentUser = sessionStorage.getItem("user");
	const watchedTitles = userWatchHistories[currentUser] || [];
	sorted = sorted.filter((movie) => !watchedTitles.includes(movie.title));

	renderMovies(sorted);
});

searchInput.addEventListener("input", () => {
	const query = searchInput.value.toLowerCase();
	let currentUser = sessionStorage.getItem("user");
	const watchedTitles = userWatchHistories[currentUser] || [];

	const filtered = allMovies
		.filter((movie) => movie.title.toLowerCase().includes(query))
		.filter((movie) => !watchedTitles.includes(movie.title));

	renderMovies(filtered);
});
function renderMovies(list) {
	const currentUser = sessionStorage.getItem("user");

	const container = document.getElementById("movies-container");
	container.innerHTML = "";

	list.forEach((movie) => {
		const card = document.createElement("div");
		card.className = "movie-card";
		card.dataset.title = movie.title;

		card.innerHTML = `<div><h3>${movie.title}</h3>
							<p>Genre:${movie.genre}</p>
							<p>Duration: ${movie.duration} mins</p>
							<p>Suggested by: ${movie.suggestedBy}</p>
							<p>Votes: <span class="vote-count">${movie.getVoteCount()}</span></p>
							</div><div>
							<button class="upvote">👍 Upvote</button>
							<button class="downvote">👎 Downvote</button>
							<button class="watch">▶️ Watch Now</button>
							</div>
						`;
		if (currentUser && movie.votes.includes(currentUser)) {
			card.classList.add("voted");
		}
		container.appendChild(card);
	});
}
document.querySelector(".platform-filters").addEventListener("change", () => {
	const checkedPlatforms = Array.from(
		document.querySelectorAll(".platform-filters input:checked")
	).map((p) => p.value);

	let currentUser = sessionStorage.getItem("user");
	const watchedTitles = userWatchHistories[currentUser] || [];

	let filtered = [...allMovies];

	if (checkedPlatforms.length > 0) {
		filtered = filtered.filter(
			(movie) =>
				movie.platforms &&
				checkedPlatforms.every((plat) => movie.platforms.includes(plat))
		);
	}

	filtered = filtered.filter((movie) => !watchedTitles.includes(movie.title));

	renderMovies(filtered);
});

const pickMovieBtn = document.getElementById("pick-movie-btn");
const tonightMovieDiv = document.getElementById("tonight-movie");

pickMovieBtn.addEventListener("click", () => {
	const currentUser = sessionStorage.getItem("user");
	if (!currentUser) {
		alert("Please login first!");
		return;
	}

	const watchedTitles = userWatchHistories[currentUser] || [];

	const availableMovies = allMovies.filter(
		(movie) => !watchedTitles.includes(movie.title)
	);

	if (availableMovies.length === 0) {
		tonightMovieDiv.textContent = "No available movies to pick";
		return;
	}

	availableMovies.sort((a, b) => b.getVoteCount() - a.getVoteCount());

	const topVotes = availableMovies[0].getVoteCount();
	const topMovies = availableMovies.filter(
		(movie) => movie.getVoteCount() === topVotes
	);

	const pickedMovie = topMovies[Math.floor(Math.random() * topMovies.length)];

	tonightMovieDiv.innerHTML = `
		<div class="movie-card">
			<h3>${pickedMovie.title}</h3>
			<p>Genre: ${pickedMovie.genre}</p>
			<p>Duration: ${pickedMovie.duration} mins</p>
			<p>Suggested by: ${pickedMovie.suggestedBy}</p>
			<p>Votes: ${pickedMovie.getVoteCount()}</p>
		</div>
	`;
});
