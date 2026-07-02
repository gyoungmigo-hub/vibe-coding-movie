const API_KEY = 'aff04a3dcbfc48ce09c91d36910fe5de';
const API_URL = 'https://api.themoviedb.org/3/movie/now_playing';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';
const POSTER_SIZE = 'w500';
const BACKDROP_SIZE = 'original';

let movies = [];
let featuredMovie = null;

const header = document.getElementById('header');
const heroBg = document.getElementById('hero-bg');
const heroTitle = document.getElementById('hero-title');
const heroOverview = document.getElementById('hero-overview');
const heroMeta = document.getElementById('hero-meta');
const movieRow = document.getElementById('movie-row');
const trendingRow = document.getElementById('trending-row');
const loading = document.getElementById('loading');
const modal = document.getElementById('modal');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalClose = document.getElementById('modal-close');
const modalHero = document.getElementById('modal-hero');
const modalBody = document.getElementById('modal-body');
const heroInfoBtn = document.getElementById('hero-info');

function getPosterUrl(path) {
  return path ? `${IMAGE_BASE}/${POSTER_SIZE}${path}` : 'https://via.placeholder.com/500x750/333/999?text=No+Image';
}

function getBackdropUrl(path) {
  return path ? `${IMAGE_BASE}/${BACKDROP_SIZE}${path}` : '';
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
}

function createMovieCard(movie, rank = null) {
  const card = document.createElement('div');
  card.className = rank !== null ? 'movie-card movie-card--rank' : 'movie-card';
  card.dataset.id = movie.id;

  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : '-';

  if (rank !== null) {
    card.innerHTML = `
      <span class="movie-card__rank">${rank + 1}</span>
      <div>
        <img class="movie-card__poster" src="${getPosterUrl(movie.poster_path)}" alt="${movie.title}" loading="lazy">
        <div class="movie-card__info">
          <p class="movie-card__title">${movie.title}</p>
          <p class="movie-card__rating">★ ${rating}</p>
        </div>
      </div>
    `;
  } else {
    card.innerHTML = `
      <img class="movie-card__poster" src="${getPosterUrl(movie.poster_path)}" alt="${movie.title}" loading="lazy">
      <div class="movie-card__info">
        <p class="movie-card__title">${movie.title}</p>
        <p class="movie-card__rating">★ ${rating}</p>
      </div>
    `;
  }

  card.addEventListener('click', () => openModal(movie));
  return card;
}

function setHero(movie) {
  featuredMovie = movie;
  const backdrop = getBackdropUrl(movie.backdrop_path);

  if (backdrop) {
    heroBg.style.backgroundImage = `url('${backdrop}')`;
  }

  heroTitle.textContent = movie.title;
  heroOverview.textContent = movie.overview || '줄거리 정보가 없습니다.';
  heroMeta.innerHTML = `
    <span class="rating">★ ${movie.vote_average?.toFixed(1) || '-'}</span>
    <span>${formatDate(movie.release_date)}</span>
    <span>현재 상영</span>
  `;
}

function renderMovies(movieList) {
  movieRow.innerHTML = '';
  trendingRow.innerHTML = '';

  movieList.forEach((movie) => {
    movieRow.appendChild(createMovieCard(movie));
  });

  const sorted = [...movieList].sort((a, b) => b.popularity - a.popularity);
  sorted.slice(0, 10).forEach((movie, index) => {
    trendingRow.appendChild(createMovieCard(movie, index));
  });
}

function openModal(movie) {
  const backdrop = getBackdropUrl(movie.backdrop_path);
  modalHero.style.backgroundImage = backdrop ? `url('${backdrop}')` : 'none';

  modalBody.innerHTML = `
    <h2 class="modal__title">${movie.title}</h2>
    <div class="modal__meta">
      <span class="rating">★ ${movie.vote_average?.toFixed(1) || '-'}</span>
      <span>${formatDate(movie.release_date)}</span>
      <span>투표 ${movie.vote_count?.toLocaleString() || 0}건</span>
    </div>
    <p class="modal__overview">${movie.overview || '줄거리 정보가 없습니다.'}</p>
    <div class="modal__details">
      <div>
        <p class="modal__detail-label">원제</p>
        <p>${movie.original_title || '-'}</p>
      </div>
      <div>
        <p class="modal__detail-label">언어</p>
        <p>${movie.original_language?.toUpperCase() || '-'}</p>
      </div>
      <div>
        <p class="modal__detail-label">인기도</p>
        <p>${Math.round(movie.popularity || 0)}</p>
      </div>
    </div>
  `;

  modal.classList.add('modal--open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modal.classList.remove('modal--open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

async function fetchMovies() {
  try {
    const response = await fetch(
      `${API_URL}?api_key=${API_KEY}&language=ko-KR&region=KR`
    );

    if (!response.ok) {
      throw new Error(`API 오류: ${response.status}`);
    }

    const data = await response.json();
    movies = data.results;

    if (movies.length === 0) {
      movieRow.innerHTML = '<p class="error">현재 상영 중인 영화가 없습니다.</p>';
      return;
    }

    setHero(movies[0]);
    renderMovies(movies);
  } catch (error) {
    console.error(error);
    movieRow.innerHTML = `<p class="error">영화를 불러오지 못했습니다: ${error.message}</p>`;
    heroTitle.textContent = '오류 발생';
    heroOverview.textContent = 'API 연결에 실패했습니다. API 키와 네트워크 연결을 확인해 주세요.';
  }
}

window.addEventListener('scroll', () => {
  header.classList.toggle('header--scrolled', window.scrollY > 50);
});

heroInfoBtn.addEventListener('click', () => {
  if (featuredMovie) openModal(featuredMovie);
});

modalClose.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', closeModal);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

fetchMovies();
