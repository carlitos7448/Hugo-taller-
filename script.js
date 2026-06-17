/* ==============================================
   CONFIGURACION DE LA API DE OMDb
   ==============================================
   API Key obtenida mediante registro en https://www.omdbapi.com
   La clave debe ser activada mediante el enlace enviado al correo
   ============================================== */
const API_KEY = "5a926a83";

/* ==============================================
   CONSTANTES DE LA SERIE ASIGNADA
   ============================================== */
const FROM_TITLE = "From";
const FROM_IMDB_ID = "tt9813792";

/* ==============================================
   REFERENCIAS DOM
   ============================================== */
const seriesContent = document.getElementById("series-content");
const seasonContent = document.getElementById("season-content");
const seasonSelect = document.getElementById("season-select");
const refreshSeriesBtn = document.getElementById("refresh-series");
const loadSeasonBtn = document.getElementById("load-season");

/* ==============================================
   UTILIDADES DE RENDER
   ============================================== */
function renderLoading(container, message) {
    container.innerHTML = `<div class="loading-state">${message}</div>`;
}

function renderError(container, message) {
    container.innerHTML = `<div class="error-state">${message}</div>`;
}

function safeValue(value) {
    return value && value !== "N/A" ? value : "No disponible";
}

function formatRatings(ratings) {
    if (!ratings || ratings.length === 0) {
        return '<span class="rating-badge">Sin calificaciones disponibles</span>';
    }
    return ratings.map((item) => `<span class="rating-badge">${item.Source}: ${item.Value}</span>`).join("");
}

/* ==============================================
   CONEXION CON OMDb (se mantiene via fetch)
   ============================================== */
async function fetchFromByTitle() {
    const response = await fetch(
        `https://www.omdbapi.com/?apikey=${API_KEY}&t=${encodeURIComponent(FROM_TITLE)}&plot=full`
    );
    return response.json();
}

async function fetchSeason(seasonNumber) {
    const response = await fetch(
        `https://www.omdbapi.com/?apikey=${API_KEY}&i=${FROM_IMDB_ID}&Season=${seasonNumber}`
    );
    return response.json();
}

/* ==============================================
   VISTA: FICHA COMPLETA DE FROM
   ============================================== */
function renderSeriesInfo(data) {
    const posterHtml =
        data.Poster && data.Poster !== "N/A"
            ? `<img src="${data.Poster}" alt="Poster de ${safeValue(data.Title)}">`
            : '<div class="placeholder-img">Poster no disponible</div>';

    seriesContent.innerHTML = `
        <article class="serie-grid">
            <div class="poster-section">${posterHtml}</div>
            <div class="details-section">
                <h3 class="serie-title">${safeValue(data.Title)}</h3>
                <div class="info-grid">
                    <div class="info-item"><span class="info-label">Año</span><span class="info-value">${safeValue(data.Year)}</span></div>
                    <div class="info-item"><span class="info-label">Género</span><span class="info-value">${safeValue(data.Genre)}</span></div>
                    <div class="info-item"><span class="info-label">Director</span><span class="info-value">${safeValue(data.Director)}</span></div>
                    <div class="info-item"><span class="info-label">Actores</span><span class="info-value">${safeValue(data.Actors)}</span></div>
                    <div class="info-item"><span class="info-label">País</span><span class="info-value">${safeValue(data.Country)}</span></div>
                    <div class="info-item"><span class="info-label">Idioma</span><span class="info-value">${safeValue(data.Language)}</span></div>
                    <div class="info-item"><span class="info-label">IMDb</span><span class="info-value">${safeValue(data.imdbRating)}</span></div>
                    <div class="info-item"><span class="info-label">Temporadas</span><span class="info-value">${safeValue(data.totalSeasons)}</span></div>
                    <div class="info-item"><span class="info-label">Premios</span><span class="info-value">${safeValue(data.Awards)}</span></div>
                </div>
                <p class="plot-text">${safeValue(data.Plot)}</p>
                <div>${formatRatings(data.Ratings)}</div>
            </div>
        </article>
    `;
}

/* ==============================================
   VISTA: EPISODIOS POR TEMPORADA
   ============================================== */
function renderSeasonInfo(data, seasonNumber) {
    if (!data.Episodes || data.Episodes.length === 0) {
        seasonContent.innerHTML = '<div class="placeholder-img">No hay episodios para esta temporada.</div>';
        return;
    }

    const episodesHtml = data.Episodes.map(
        (episode) => `
        <article class="episode-item">
            <div class="episode-top">
                <span class="episode-number">Episodio ${safeValue(episode.Episode)}</span>
                <span class="episode-title">${safeValue(episode.Title)}</span>
            </div>
            <div class="episode-meta">Estreno: ${safeValue(episode.Released)}</div>
            <div class="episode-meta">Calificación IMDb: ${safeValue(episode.imdbRating)}</div>
        </article>
    `
    ).join("");

    seasonContent.innerHTML = `
        <div class="episode-list">
            <h3 class="serie-title">FROM - Temporada ${seasonNumber}</h3>
            ${episodesHtml}
        </div>
    `;
}

/* ==============================================
   LOGICA PRINCIPAL
   ============================================== */
async function loadSeriesData() {
    renderLoading(seriesContent, "Cargando información de FROM...");
    try {
        const data = await fetchFromByTitle();
        if (data.Response === "False") {
            renderError(seriesContent, `OMDb respondió: ${data.Error}`);
            return;
        }

        renderSeriesInfo(data);

        const totalSeasons = Number.parseInt(data.totalSeasons, 10) || 1;
        seasonSelect.innerHTML = "";
        for (let season = 1; season <= totalSeasons; season += 1) {
            const option = document.createElement("option");
            option.value = String(season);
            option.textContent = `Temporada ${season}`;
            seasonSelect.appendChild(option);
        }
    } catch (error) {
        renderError(seriesContent, `Error de conexión: ${error.message}`);
    }
}

async function loadSeasonData() {
    const seasonNumber = seasonSelect.value || "1";
    renderLoading(seasonContent, `Cargando episodios de la temporada ${seasonNumber}...`);

    try {
        const data = await fetchSeason(seasonNumber);
        if (data.Response === "False") {
            renderError(seasonContent, `OMDb respondió: ${data.Error}`);
            return;
        }
        renderSeasonInfo(data, seasonNumber);
    } catch (error) {
        renderError(seasonContent, `Error de conexión: ${error.message}`);
    }
}

refreshSeriesBtn.addEventListener("click", () => {
    loadSeriesData();
});

loadSeasonBtn.addEventListener("click", () => {
    loadSeasonData();
});

window.addEventListener("DOMContentLoaded", async () => {
    await loadSeriesData();
    await loadSeasonData();
});