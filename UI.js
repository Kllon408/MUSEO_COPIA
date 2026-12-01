let panelInfo;
let modalCarta;
let modalPergamino;

window.inicializarUI = function() {
    // HUD de instrucciones: texto distinto según el dispositivo
    const hud = document.getElementById('hud');
    if (hud && window.ES_MOVIL) {
        hud.innerHTML = 'Usa el <b>joystick</b> para moverte<br>y <b>desliza</b> para mirar<br><b>Toca</b> un objeto para examinarlo';
    }

    // Panel de piezas de oro
    panelInfo = document.createElement('div');
    panelInfo.id = 'panelInfo';
    panelInfo.innerHTML = `
        <h2 id="infoTitulo"></h2>
        <p id="infoCult" class="cult"></p>
        <p id="infoMus" class="mus"></p>
        <p id="infoDesc" class="desc"></p>
        <button id="btnCerrarInfo">Cerrar</button>
    `;
    document.body.appendChild(panelInfo);

    document.getElementById('btnCerrarInfo').addEventListener('click', () => {
        panelInfo.style.display = 'none';
    });

    // Modal para la Espada de Bolívar (estilos responsivos en index.html)
    modalCarta = document.createElement('div');
    modalCarta.id = 'modalCarta';
    modalCarta.className = 'modal-museo';
    modalCarta.innerHTML = `
        <h2 id="tituloCarta"></h2>
        <img id="imgCarta" src="" alt="Carta">
        <div class="modal-botones">
            <button id="btnFlechaIzq" class="btn-tactil btn-dorado">&#8592;</button>
            <button id="btnCerrarCarta" class="btn-tactil btn-oscuro">Cerrar</button>
            <button id="btnFlechaDer" class="btn-tactil btn-dorado">&#8594;</button>
        </div>
    `;
    document.body.appendChild(modalCarta);

    document.getElementById('btnCerrarCarta').addEventListener('click', () => { modalCarta.style.display = 'none'; });
    document.getElementById('btnFlechaDer').addEventListener('click', () => { window.location.href = 'https://ximenaflechas8a.github.io/museo-colombia/'; });
    document.getElementById('btnFlechaIzq').addEventListener('click', () => { alert('¡Museo por completar! Pronto enlazaremos otra sala.'); });

    // Modal para los Pergaminos (estilos responsivos en index.html)
    modalPergamino = document.createElement('div');
    modalPergamino.id = 'modalPergamino';
    modalPergamino.className = 'modal-museo';
    modalPergamino.innerHTML = `
        <h2 id="tituloPergamino"></h2>
        <img id="imgPergamino" src="" alt="Pergamino">
        <p id="textoPergamino"></p>
        <button id="btnCerrarPergamino" class="btn-tactil btn-pergamino">Guardar Fragmento</button>
    `;
    document.body.appendChild(modalPergamino);

    document.getElementById('btnCerrarPergamino').addEventListener('click', () => {
        modalPergamino.style.display = 'none';
    });

    // Inicializar contador visual
    actualizarContadorPergaminos();
    window.actualizarContadorPiezas();
};

// --- LÓGICA DE PERGAMINOS ---
window.abrirPergamino = function(data) {
    // CAMBIO: Usar sessionStorage en lugar de localStorage
    let recolectados = JSON.parse(sessionStorage.getItem('pergaminosRecolectados')) || [];
    
    // Si no está recolectado, añadirlo
    if (!recolectados.includes(data.id)) {
        recolectados.push(data.id);
        sessionStorage.setItem('pergaminosRecolectados', JSON.stringify(recolectados));
        actualizarContadorPergaminos();
    }

    const titulo = document.getElementById('tituloPergamino');
    const img = document.getElementById('imgPergamino');
    const texto = document.getElementById('textoPergamino');
    const btn = document.getElementById('btnCerrarPergamino');

    // Si ya tiene los 6, el botón dice "Ver Pergamino Completo"
    if (recolectados.length >= 6) {
        titulo.textContent = "¡Pergamino Completado!";
        texto.textContent = "Has unido todos los fragmentos. La historia está completa.";
        img.src = 'modelos/Pergaminos/completa.png'; // Muestra la imagen final
        btn.textContent = "Cerrar Crónica";
    } else {
        titulo.textContent = `Fragmento ${data.id} - ${data.sala}`;
        texto.textContent = data.texto;
        img.src = data.img;
        btn.textContent = "Guardar Fragmento";
    }

    modalPergamino.style.display = 'flex';
};

// --- AVISO TEMPORAL ---
window.mostrarAviso = function(texto) {
    const aviso = document.createElement('div');
    aviso.style.cssText = `
        position: fixed; top: 80px; left: 50%; transform: translateX(-50%);
        background: rgba(0,0,0,0.9); color: #ffd700; border: 1px solid #ffd700;
        border-radius: 6px; padding: 12px 20px; font-family: Georgia, serif;
        font-size: 15px; z-index: 150; text-align: center; pointer-events: none;
    `;
    aviso.textContent = texto;
    document.body.appendChild(aviso);
    setTimeout(() => aviso.remove(), 4000);
};

// --- DESBLOQUEO DE PUERTAS SEGÚN FRAGMENTOS ---
window.actualizarBarreras = function(recolectados) {
    const previos = recolectados.filter(id => id !== 6).length;

    if (previos >= 5 && window.abrirBarrera && window.abrirBarrera('sala6')) {
        window.mostrarAviso('¡Se abrió la Sala 6! Ya puedes entrar.');
    }
    if (recolectados.length >= 6 && window.abrirBarrera && window.abrirBarrera('salida')) {
        window.mostrarAviso('¡Pergamino completo! La salida principal está abierta.');
    }
};

// --- SECRETOS: 6 pergaminos + 1 de la Espada de Bolívar = 7 ---
window.TOTAL_SECRETOS = 7;

// La espada se guarda aparte para no alterar la lógica de pergaminos y barreras
window.espadaDescubierta = function() {
    return sessionStorage.getItem('espadaDescubierta') === '1';
};

window.contarPergaminos = function() {
    return (JSON.parse(sessionStorage.getItem('pergaminosRecolectados')) || []).length;
};

window.contarSecretos = function() {
    return window.contarPergaminos() + (window.espadaDescubierta() ? 1 : 0);
};

window.actualizarContadorPergaminos = function() {
    const recolectados = JSON.parse(sessionStorage.getItem('pergaminosRecolectados')) || [];
    window.actualizarBarreras(recolectados);

    const secretos = window.contarSecretos();
    const hud = document.getElementById('hud-pergaminos');
    if (hud) {
        if (secretos >= window.TOTAL_SECRETOS) {
            hud.textContent = `¡Has descubierto la verdad (${secretos}/${window.TOTAL_SECRETOS})!`;
            hud.style.color = "#00ff00";
            hud.style.borderColor = "#00ff00";
            hud.style.textShadow = "0 0 5px #00ff00";
        } else {
            hud.textContent = `Secretos descubiertos (${secretos}/${window.TOTAL_SECRETOS})`;
            hud.style.color = "#ffd700";
            hud.style.borderColor = "#ffd700";
            hud.style.textShadow = "0 0 5px #ffd700";
        }
    }
};

// --- PIEZAS DE ORO EXAMINADAS ---
window.MINIMO_PIEZAS_ESPADA = 5;

// Solo cuentan las vitrinas de oro: no la Espada (ID 42) ni los periódicos/documentos (IDs 52-57)
window.esPiezaDeOro = function(piezaData) {
    return !!piezaData && piezaData.id !== 42 && !(piezaData.id >= 52 && piezaData.id <= 57);
};

window.obtenerPiezasExaminadas = function() {
    try {
        return JSON.parse(sessionStorage.getItem('piezasExaminadas')) || [];
    } catch (e) {
        return [];
    }
};

window.contarPiezasExaminadas = function() {
    return window.obtenerPiezasExaminadas().length;
};

// Devuelve true solo si la pieza NO había sido vista antes
window.registrarPiezaExaminada = function(id) {
    const vistas = window.obtenerPiezasExaminadas();
    if (vistas.includes(id)) return false;
    vistas.push(id);
    sessionStorage.setItem('piezasExaminadas', JSON.stringify(vistas));
    window.actualizarContadorPiezas();
    return true;
};

window.actualizarContadorPiezas = function() {
    const hud = document.getElementById('hud-piezas');
    if (!hud) return;
    const total = window.TOTAL_PIEZAS || 41;
    const vistas = window.contarPiezasExaminadas();
    hud.textContent = `Piezas examinadas (${vistas}/${total})`;
    if (vistas >= total) {
        hud.style.color = "#00ff00";
        hud.style.borderColor = "#00ff00";
    } else {
        hud.style.color = "#e6c65c";
        hud.style.borderColor = "#c9a227";
    }
};

// --- PENSAMIENTOS DEL EXPLORADOR ---
window.FRASES_EXPLORADOR = [
    "Increíble... esta pieza salió de Colombia hace más de 100 años.",
    "¿Cómo habrá llegado esto hasta aquí? Su brillo es hipnótico.",
    "Me pregunto quién sería el orfebre que moldeó este metal con tanta paciencia.",
    "Es hermosa, pero me da un poco de tristeza verla tan lejos de casa.",
    "Parece que el oro no solo guarda riqueza, sino también secretos de nuestra historia.",
    "Al verla aquí, me doy cuenta de la magnitud de lo que nos fue arrebatado.",
    "El brillo es perfecto, pero el contexto es lo que realmente le da vida.",
    "Me imagino a los antiguos líderes luciendo algo así en sus rituales.",
    "Dicen que el oro nunca pierde su valor... pero sí pierde su origen.",
    "Me pregunto cuántas manos habrán tocado esta pieza antes de llegar a esta vitrina.",
    "Cada detalle fue hecho a mano, sin prisa. Hoy nadie recuerda su nombre.",
    "Debió de ser una ofrenda sagrada. Ahora es una pieza más en una vitrina.",
    "Qué raro: estoy mirando algo nuestro, pero la etiqueta dice otro país.",
    "Si pudiera hablar, ¿qué historia contaría esta pieza?",
    "Tanto trabajo para que termine detrás de un cristal, tan lejos de su tierra.",
    "El oro resiste el paso del tiempo, pero la memoria se desvanece más rápido.",
    "Me da la sensación de que esta pieza todavía espera volver a casa.",
    "Alguien la enterró con cuidado. Alguien más la desenterró sin preguntar.",
    "Es increíble que algo tan pequeño cargue siglos de historia.",
    "Entre tanto brillo, lo que más me llama la atención es lo que no se cuenta."
];

let _bolsaFrases = [];
let _divPensamiento = null;
let _timerPensamiento = null;

// Baraja las frases y las reparte sin repetir hasta agotarlas
function _siguienteFrase() {
    if (_bolsaFrases.length === 0) {
        _bolsaFrases = window.FRASES_EXPLORADOR.slice();
        for (let i = _bolsaFrases.length - 1; i > 0; i--) {
            const k = Math.floor(Math.random() * (i + 1));
            [_bolsaFrases[i], _bolsaFrases[k]] = [_bolsaFrases[k], _bolsaFrases[i]];
        }
    }
    return _bolsaFrases.pop();
}

window.ocultarPensamiento = function() {
    if (_timerPensamiento) { clearTimeout(_timerPensamiento); _timerPensamiento = null; }
    if (_divPensamiento) { _divPensamiento.remove(); _divPensamiento = null; }
};

window.mostrarPensamiento = function(textoForzado) {
    window.ocultarPensamiento();

    const div = document.createElement('div');
    div.id = 'pensamientoExplorador';
    const movil = !!window.ES_MOVIL;
    div.style.cssText = `
        position: fixed; bottom: ${movil ? '10px' : '70px'}; left: 50%; transform: translateX(-50%);
        max-width: 620px; width: calc(100% - ${movil ? '24px' : '40px'}); text-align: center; z-index: 150;
        pointer-events: none; color: #e8d9a8; font: italic ${movil ? '14px' : '19px'}/1.5 Georgia, serif;
        padding: ${movil ? '8px 14px' : '14px 26px'}; background: rgba(0,0,0,0.7);
        border: 1px solid rgba(201,162,39,0.6); border-radius: 10px;
        text-shadow: 0 0 10px rgba(230,198,92,0.5);
        opacity: 0; transition: opacity 1.2s ease;
    `;
    div.textContent = `“${textoForzado || _siguienteFrase()}”`;
    document.body.appendChild(div);
    _divPensamiento = div;

    setTimeout(() => { if (_divPensamiento === div) div.style.opacity = '1'; }, 30);
    // ~1.2 s de entrada + ~3.6 s visible + 1.2 s de salida
    _timerPensamiento = setTimeout(() => {
        if (_divPensamiento !== div) return;
        div.style.opacity = '0';
        _timerPensamiento = setTimeout(() => {
            if (_divPensamiento === div) { div.remove(); _divPensamiento = null; _timerPensamiento = null; }
        }, 1300);
    }, 4800);
};

// --- LÓGICA NORMAL DE PIEZAS ---
window.mostrarInfo = function(piezaData) {
    if (piezaData.id === 42) {
        // Defensa extra: la carta solo se abre con 6 pergaminos + 5 piezas examinadas
        if (window.puedeAbrirEspada && !window.puedeAbrirEspada()) {
            window.avisarEspadaBloqueada();
            return;
        }
        document.getElementById('tituloCarta').textContent = piezaData.nombre;
        document.getElementById('imgCarta').src = 'modelos/Sala6/carta_museo_del_oro.png'; 
        modalCarta.style.display = 'flex';

        // Abrir la carta de la Espada de Bolívar suma el 7º secreto
        if (!window.espadaDescubierta()) {
            sessionStorage.setItem('espadaDescubierta', '1');
            window.actualizarContadorPergaminos();
        }
    } else {
        document.getElementById('infoTitulo').textContent = piezaData.nombre;
        document.getElementById('infoCult').textContent = `Cultura: ${piezaData.cultura}`;
        document.getElementById('infoMus').textContent = `Museo: ${piezaData.museo} (${piezaData.pais})`;
        document.getElementById('infoDesc').textContent = piezaData.descripcion;
        panelInfo.style.display = 'block';
    }
};