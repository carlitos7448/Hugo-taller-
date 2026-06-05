/* ==============================================
   CONFIGURACION DE LA API DE OMDb
   ==============================================
   API Key obtenida mediante registro en https://www.omdbapi.com
   La clave debe ser activada mediante el enlace enviado al correo
   ============================================== */

const API_KEY = '5a926a83';

/* ==============================================
   VARIABLES GLOBALES
   ============================================== */

// Lista de años disponibles para la busqueda por año
const yearsList = [2020, 2021, 2022, 2023, 2024, 2025];
let currentYear = 2022;

/* ==============================================
   MANEJO DE NAVEGACION PRINCIPAL
   Controla la visualizacion de los paneles segun el boton seleccionado
   ============================================== */

const navBtns = document.querySelectorAll('.nav-btn');
const panels = {
    serie: document.getElementById('panel-serie'),
    temporada: document.getElementById('panel-temporada'),
    episodio: document.getElementById('panel-episodio'),
    anio: document.getElementById('panel-anio'),
    id: document.getElementById('panel-id')
};

/**
 * Funcion: activatePanel
 * Descripcion: Activa el panel correspondiente al tipo de consulta seleccionado
 * Parametro: type - string que identifica el panel a mostrar
 */
function activatePanel(type) {
    Object.values(panels).forEach(panel => {
        if (panel) panel.classList.remove('active');
    });
    if (panels[type]) panels[type].classList.add('active');
    
    navBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.type === type) {
            btn.classList.add('active');
        }
    });
}

// Asignacion de eventos a los botones de navegacion
navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const type = btn.dataset.type;
        activatePanel(type);
    });
});

/* ==============================================
   FUNCIONES DE UTILIDAD
   ============================================== */

/**
 * Funcion: cambiarYear
 * Descripcion: Cambia el año actual al siguiente en la lista de años disponibles
 * Se utiliza en el selector de año que funciona sin caja de texto
 * El usuario hace clic en el elemento y el año cambia ciclicamente
 */
function cambiarYear() {
    const currentIndex = yearsList.indexOf(currentYear);
    const nextIndex = (currentIndex + 1) % yearsList.length;
    currentYear = yearsList[nextIndex];
    document.getElementById('year-value').innerHTML = currentYear;
}

/**
 * Funcion: showLoading
 * Descripcion: Muestra un indicador de carga mientras se espera la respuesta de la API
 * Mejora la experiencia del usuario informando que el proceso esta en curso
 */
function showLoading() {
    document.getElementById('result-content').innerHTML = `
        <div class="loading-state">
            <div class="spinner"></div>
            <p style="color: #d4a017;">Cargando informacion desde OMDb API...</p>
        </div>
    `;
}

/**
 * Funcion: showError
 * Descripcion: Muestra un mensaje de error cuando ocurre un problema en la consulta
 * Manejo de errores requerido por el ejercicio
 * Parametro: message - texto del error a mostrar al usuario
 */
function showError(message) {
    document.getElementById('result-content').innerHTML = `
        <div class="error-state">
            <p>ERROR: ${message}</p>
            <div class="placeholder-img" style="margin-top: 20px;">No se pudo obtener la informacion solicitada</div>
        </div>
    `;
}

/**
 * Funcion: formatRating
 * Descripcion: Formatea las calificaciones obtenidas de la API
 * Si no hay calificaciones, muestra un mensaje informativo
 * Parametro: ratings - array de calificaciones de la API
 * Retorna: string HTML con las calificaciones formateadas
 */
function formatRating(ratings) {
    if (!ratings || ratings.length === 0) {
        return '<span class="rating-badge">Sin calificaciones disponibles</span>';
    }
    return ratings.map(r => `<span class="rating-badge">${r.Source}: ${r.Value}</span>`).join('');
}

/* ==============================================
   FUNCIONES DE VISUALIZACION DE RESULTADOS
   ============================================== */

/**
 * Funcion: displaySerieInfo
 * Descripcion: Muestra la informacion completa de una serie en el area de resultados
 * Valida si los datos existen, si no muestra textos informativos como solicita el ejercicio
 * Parametro: data - objeto JSON con la respuesta de la API
 */
function displaySerieInfo(data) {
    // Validacion de poster - si no existe o es N/A mostrar placeholder
    const posterHtml = (data.Poster && data.Poster !== 'N/A') 
        ? `<img src="${data.Poster}" alt="${data.Title}">`
        : `<div class="placeholder-img">POSTER NO DISPONIBLE</div>`;
    
    document.getElementById('result-content').innerHTML = `
        <div class="info-card">
            <div class="serie-grid">
                <div class="poster-section">
                    ${posterHtml}
                </div>
                <div class="details-section">
                    <div class="serie-title">${data.Title || 'No disponible'}</div>
                    <div class="info-grid">
                        <div class="info-item"><span class="info-label">AÑO</span><span class="info-value">${data.Year || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">DURACION</span><span class="info-value">${data.Runtime || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">GENERO</span><span class="info-value">${data.Genre || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">PAIS</span><span class="info-value">${data.Country || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">IDIOMA</span><span class="info-value">${data.Language || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">DIRECTOR</span><span class="info-value">${data.Director || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">ESCRITORES</span><span class="info-value">${data.Writer || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">ACTORES</span><span class="info-value">${data.Actors || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">PREMIOS</span><span class="info-value">${data.Awards || 'No disponible'}</span></div>
                    </div>
                    <div class="plot-text"><strong>SINOPSIS:</strong><br>${data.Plot || 'No disponible'}</div>
                    <div style="margin-top: 16px;">${formatRating(data.Ratings)}</div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Funcion: displaySeasonInfo
 * Descripcion: Muestra los episodios de una temporada especifica con su descripcion
 * Cada episodio incluye numero, titulo, fecha y sinopsis
 * Parametros: data - respuesta de API, serieTitle - nombre de serie, season - numero temporada
 */
function displaySeasonInfo(data, serieTitle, season) {
    // Verificar si la API devolvio un error
    if (data.Error) {
        showError(`No se encontraron episodios para "${serieTitle}" Temporada ${season}`);
        return;
    }

    let episodesHtml = `
        <div class="info-card">
            <div class="serie-title" style="font-size: 1.3rem;">${data.Title || serieTitle} - TEMPORADA ${season}</div>
            <div class="info-item" style="margin-bottom: 20px;">
                <span class="info-label">TOTAL DE EPISODIOS</span>
                <span class="info-value">${data.Episodes ? data.Episodes.length : 'No disponible'}</span>
            </div>
            <div class="episode-list">
    `;
    
    // Validacion de existencia de episodios
    if (data.Episodes && data.Episodes.length > 0) {
        data.Episodes.forEach(ep => {
            // Verificar si existe descripcion del episodio
            const description = ep.Plot || 'DESCRIPCION NO DISPONIBLE - La API no suministro esta informacion';
            
            episodesHtml += `
                <div class="episode-item">
                    <div class="episode-header">
                        <span class="episode-number">EPISODIO ${ep.Episode}</span>
                        <span class="episode-title">${ep.Title || 'Titulo no disponible'}</span>
                        <span class="episode-rating">IMDb: ${ep.imdbRating || 'No disponible'}</span>
                    </div>
                    <div class="episode-date">Fecha de estreno: ${ep.Released || 'No disponible'}</div>
                    <div class="episode-description"><strong>SINOPSIS:</strong><br>${description}</div>
                </div>
            `;
        });
    } else {
        episodesHtml += '<div class="placeholder-img">No se encontraron episodios para mostrar</div>';
    }
    
    episodesHtml += `</div></div>`;
    document.getElementById('result-content').innerHTML = episodesHtml;
}

/**
 * Funcion: displayEpisodeDetail
 * Descripcion: Muestra la informacion detallada de un episodio especifico
 * Incluye sinopsis completa, calificaciones y datos tecnicos
 * Parametros: data - respuesta de API, serie - nombre de la serie
 */
function displayEpisodeDetail(data, serie) {
    // Validacion de poster
    const posterHtml = (data.Poster && data.Poster !== 'N/A') 
        ? `<img src="${data.Poster}" alt="${data.Title}">`
        : `<div class="placeholder-img">POSTER NO DISPONIBLE</div>`;
    
    document.getElementById('result-content').innerHTML = `
        <div class="info-card">
            <div class="serie-grid">
                <div class="poster-section">
                    ${posterHtml}
                </div>
                <div class="details-section">
                    <div class="serie-title" style="font-size: 1.3rem;">${data.Title || 'Titulo no disponible'}</div>
                    <div class="info-grid">
                        <div class="info-item"><span class="info-label">SERIE</span><span class="info-value">${serie}</span></div>
                        <div class="info-item"><span class="info-label">TEMPORADA</span><span class="info-value">${data.Season || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">EPISODIO</span><span class="info-value">${data.Episode || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">FECHA DE ESTRENO</span><span class="info-value">${data.Released || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">DURACION</span><span class="info-value">${data.Runtime || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">DIRECTOR</span><span class="info-value">${data.Director || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">ESCRITOR</span><span class="info-value">${data.Writer || 'No disponible'}</span></div>
                        <div class="info-item"><span class="info-label">ACTORES</span><span class="info-value">${data.Actors || 'No disponible'}</span></div>
                    </div>
                    <div class="plot-text"><strong>SINOPSIS COMPLETA:</strong><br>${data.Plot || 'DESCRIPCION NO DISPONIBLE'}</div>
                    <div style="margin-top: 16px;">${formatRating(data.Ratings)}</div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Funcion: displaySearchByYear
 * Descripcion: Muestra los resultados de busqueda por año
 * Parametros: data - respuesta de API, year - año buscado
 */
function displaySearchByYear(data, year) {
    // Verificar si la API devolvio un error o no encontro resultados
    if (data.Error || !data.Search) {
        showError(`No se encontraron series del año ${year}`);
        return;
    }

    let resultsHtml = `
        <div class="info-card">
            <div class="serie-title" style="font-size: 1.3rem;">SERIES DEL AÑO ${year}</div>
            <div class="info-item" style="margin-bottom: 20px;">
                <span class="info-label">TOTAL ENCONTRADOS</span>
                <span class="info-value">${data.totalResults || 'No disponible'}</span>
            </div>
            <div class="episode-list">
    `;
    
    if (data.Search && data.Search.length > 0) {
        // Limitar a 15 resultados para no saturar la pantalla
        data.Search.slice(0, 15).forEach(serie => {
            resultsHtml += `
                <div class="episode-item">
                    <div class="episode-header">
                        <span class="episode-title">${serie.Title}</span>
                        <span class="episode-rating">Año: ${serie.Year || 'No disponible'}</span>
                    </div>
                    <div class="episode-date">Tipo: ${serie.Type} | IMDb ID: ${serie.imdbID}</div>
                </div>
            `;
        });
    } else {
        resultsHtml += '<div class="placeholder-img">No se encontraron series para mostrar</div>';
    }
    
    resultsHtml += `</div></div>`;
    document.getElementById('result-content').innerHTML = resultsHtml;
}

/* ==============================================
   FUNCIONES DE CONSULTA A LA API
   Cada funcion utiliza un endpoint especifico de OMDb
   ============================================== */

/**
 * Funcion: buscarSerie
 * Descripcion: Consulta la API de OMDb para obtener informacion de una serie por su titulo
 * Endpoint utilizado: https://www.omdbapi.com/?apikey={KEY}&t={TITULO}&plot=full
 * Maneja errores de conexion y respuestas vacias
 */
async function buscarSerie() {
    const serie = document.getElementById('serie-select').value;
    showLoading();
    
    try {
        const response = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&t=${encodeURIComponent(serie)}&plot=full`);
        const data = await response.json();
        
        if (data.Response === 'False') {
            showError(`La serie "${serie}" no fue encontrada. Verifique el nombre.`);
        } else {
            displaySerieInfo(data);
        }
    } catch (error) {
        showError('Error de conexion con la API: ' + error.message);
    }
}

/**
 * Funcion: buscarTemporada
 * Descripcion: Consulta la API para obtener los episodios de una temporada especifica
 * Endpoints utilizados:
 *   1. Primero busca el ID de la serie por titulo (/t={titulo})
 *   2. Luego consulta la temporada usando ese ID (/i={imdbID}&Season={num})
 * Parametros: Serie seleccionada y numero de temporada
 */
async function buscarTemporada() {
    const serie = document.getElementById('temporada-serie').value;
    const season = document.getElementById('season-select').value;
    showLoading();
    
    try {
        // PRIMER PASO: Obtener el IMDb ID de la serie
        const searchResponse = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&t=${encodeURIComponent(serie)}`);
        const searchData = await searchResponse.json();
        
        if (searchData.Response === 'False') {
            showError(`La serie "${serie}" no fue encontrada.`);
            return;
        }
        
        // SEGUNDO PASO: Obtener la temporada especifica usando el IMDb ID
        const response = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&i=${searchData.imdbID}&Season=${season}`);
        const data = await response.json();
        
        displaySeasonInfo(data, serie, season);
    } catch (error) {
        showError('Error de conexion con la API: ' + error.message);
    }
}

/**
 * Funcion: buscarEpisodioIndividual
 * Descripcion: Busca un episodio especifico con todos sus detalles incluyendo sinopsis
 * Endpoint: /?i={imdbID}&Season={num}&Episode={num}
 * Muestra la descripcion completa del episodio
 */
async function buscarEpisodioIndividual() {
    const serie = document.getElementById('episodio-serie').value;
    const season = document.getElementById('episodio-season').value;
    const episode = document.getElementById('episodio-number').value;
    showLoading();
    
    try {
        // Obtener el IMDb ID de la serie
        const searchResponse = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&t=${encodeURIComponent(serie)}`);
        const searchData = await searchResponse.json();
        
        if (searchData.Response === 'False') {
            showError(`La serie "${serie}" no fue encontrada.`);
            return;
        }
        
        // Obtener el episodio especifico
        const response = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&i=${searchData.imdbID}&Season=${season}&Episode=${episode}`);
        const data = await response.json();
        
        if (data.Response === 'False') {
            showError(`No se encontro el episodio ${episode} de la temporada ${season} de "${serie}"`);
            return;
        }
        
        displayEpisodeDetail(data, serie);
    } catch (error) {
        showError('Error de conexion con la API: ' + error.message);
    }
}

/**
 * Funcion: buscarPorAnio
 * Descripcion: Busca series estrenadas en un año especifico
 * Endpoint: https://www.omdbapi.com/?apikey={KEY}&s=series&y={AÑO}&type=series
 */
async function buscarPorAnio() {
    showLoading();
    
    try {
        const response = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&s=series&y=${currentYear}&type=series`);
        const data = await response.json();
        displaySearchByYear(data, currentYear);
    } catch (error) {
        showError('Error de conexion con la API: ' + error.message);
    }
}

/**
 * Funcion: buscarPorID
 * Descripcion: Busca una serie utilizando su identificador unico de IMDb
 * Endpoint: https://www.omdbapi.com/?apikey={KEY}&i={IMDB_ID}&plot=full
 * Este metodo es mas preciso porque el ID es unico
 */
async function buscarPorID() {
    const imdbID = document.getElementById('id-select').value;
    showLoading();
    
    try {
        const response = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&i=${imdbID}&plot=full`);
        const data = await response.json();
        
        if (data.Response === 'False') {
            showError(`El ID "${imdbID}" no fue encontrado.`);
        } else {
            displaySerieInfo(data);
        }
    } catch (error) {
        showError('Error de conexion con la API: ' + error.message);
    }
}

/* ==============================================
   INICIALIZACION DE LA PAGINA
   ============================================== */

/**
 * Evento que se ejecuta cuando el DOM ha sido cargado completamente
 * Carga automaticamente la informacion de la serie asignada "FROM"
 * Esto cumple con el requisito de mostrar la serie asignada al iniciar
 */
window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        buscarSerie();
    }, 500);
});