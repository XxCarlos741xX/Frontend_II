// ==================== VARIABLES GLOBALES ==================== //
const USUARIOS_BASE = {
    admin: "admin123",
    usuario: "1234",
    demo: "demo"
};

// Películas de prueba iniciales si LocalStorage está vacío
const PELICULAS_INICIALES = [
    {
        id: 1,
        titulo: "Inception",
        genero: "Ciencia Ficción",
        director: "Christopher Nolan",
        ano: 2010,
        calificacion: 8.8,
        descripcion: "Un ladrón que roba secretos corporativos a través del uso de la tecnología de intercambio de sueños.",
        imagen: "https://m.media-amazon.com/images/M/MV3BNGVmMWIxMDctZGY2YS00YzA0LWEzZDktMzNiY2E2ZmJiMGE3XkEyXkFqcGc@._V1_.jpg"
    },
    {
        id: 2,
        titulo: "The Dark Knight",
        genero: "Acción",
        director: "Christopher Nolan",
        ano: 2008,
        calificacion: 9.0,
        descripcion: "Cuando la amenaza conocida como el Guasón causa estragos en Gotham, Batman debe aceptar uno de sus mayores desafíos.",
        imagen: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_.jpg"
    },
    {
        id: 3,
        titulo: "Interstellar",
        genero: "Ciencia Ficción",
        director: "Christopher Nolan",
        ano: 2014,
        calificacion: 8.7,
        descripcion: "Un equipo de exploradores viaja a través de un agujero de gusano en el espacio para asegurar la supervivencia humana.",
        imagen: "https://m.media-amazon.com/images/M/MV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc@._V1_.jpg"
    }
];

let peliculas = [];
let usuarioActual = null;
let idPeliculaEditar = null; // null si es creación, numérico si es edición

// Modales de Bootstrap
let modalPeliculaBS = null;
let modalDetallesBS = null;


// ==================== INICIALIZACIÓN ==================== //
document.addEventListener("DOMContentLoaded", function() {
    // Inicializar instancias de modales de Bootstrap
    const modalPeliculaEl = document.getElementById("modalPelicula");
    if (modalPeliculaEl) modalPeliculaBS = new bootstrap.Modal(modalPeliculaEl);

    const modalDetallesEl = document.getElementById("modalDetalles");
    if (modalDetallesEl) modalDetallesBS = new bootstrap.Modal(modalDetallesEl);

    // Cargar películas desde LocalStorage
    peliculas = obtenerPeliculasStorage();

    // Verificar sesión y cargar eventos
    inicializarApp();
    eventos();
});

function inicializarApp() {
    const userLogged = localStorage.getItem("usuarioLogueado");
    if (userLogged) {
        usuarioActual = JSON.parse(userLogged);
        mostrarDashboard();
    } else {
        mostrarLogin();
    }
}


// ==================== EVENTOS Y ESCUCHADORES ==================== //
function eventos() {
    // Formulario Login
    document.querySelector("#formLogin").addEventListener("submit", login);

    // Formulario Registro
    document.querySelector("#formRegistro").addEventListener("submit", registro);

    // Botones Nav
    document.querySelector("#btnLogout").addEventListener("click", logout);
    document.querySelector("#btnLogin").addEventListener("click", mostrarLogin);
    document.querySelector("#btnAgregar").addEventListener("click", prepararModalAgregar);

    // Enlace en registro para volver a login
    document.querySelector("#linkLogin").addEventListener("click", function(e) {
        e.preventDefault();
        const tabLoginBtn = document.querySelector("#login-tab");
        if (tabLoginBtn) {
            const tab = new bootstrap.Tab(tabLoginBtn);
            tab.show();
        }
    });

    // Guardar Película
    document.querySelector("#btnGuardarPelicula").addEventListener("click", guardarPelicula);

    // Filtros y Búsqueda
    document.querySelector("#inputBuscar").addEventListener("input", filtrarPeliculas);
    document.querySelector("#selectGenero").addEventListener("change", filtrarPeliculas);
}


// ==================== LOCALSTORAGE HELPERS ==================== //
function obtenerUsuariosStorage() {
    const guardados = JSON.parse(localStorage.getItem("usuariosRegistrados")) || {};
    return { ...USUARIOS_BASE, ...guardados };
}

function guardarUsuarioStorage(usuario, password) {
    const usuarios = JSON.parse(localStorage.getItem("usuariosRegistrados")) || {};
    usuarios[usuario] = password;
    localStorage.setItem("usuariosRegistrados", JSON.stringify(usuarios));
}

function obtenerPeliculasStorage() {
    const guardadas = localStorage.getItem("peliculas");
    if (!guardadas) {
        localStorage.setItem("peliculas", JSON.stringify(PELICULAS_INICIALES));
        return PELICULAS_INICIALES;
    }
    return JSON.parse(guardadas);
}

function guardarPeliculasStorage() {
    localStorage.setItem("peliculas", JSON.stringify(peliculas));
}


// ==================== AUTENTICACIÓN Y VISTAS ==================== //
function login(e) {
    e.preventDefault();
    const user = document.getElementById("inputUser").value.trim();
    const password = document.getElementById("inputPassword").value.trim();

    const usuarios = obtenerUsuariosStorage();

    if (usuarios[user] && usuarios[user] === password) {
        usuarioActual = user;
        localStorage.setItem("usuarioLogueado", JSON.stringify(user));
        mostrarDashboard();
        document.querySelector("#formLogin").reset();
    } else {
        alert("Usuario o contraseña incorrectos");
    }
}

function registro(e) {
    e.preventDefault();
    const user = document.getElementById("inputUserReg").value.trim();
    const pass = document.getElementById("inputPasswordReg").value;
    const confirmPass = document.getElementById("inputConfirmPassword").value;

    if (user.length < 4) {
        alert("El usuario debe tener al menos 4 caracteres.");
        return;
    }

    if (pass.length < 6) {
        alert("La contraseña debe tener al menos 6 caracteres.");
        return;
    }

    if (pass !== confirmPass) {
        alert("Las contraseñas no coinciden.");
        return;
    }

    const usuarios = obtenerUsuariosStorage();
    if (usuarios[user]) {
        alert("El usuario ya existe. Intenta con otro.");
        return;
    }

    guardarUsuarioStorage(user, pass);
    alert("¡Cuenta creada exitosamente! Ya puedes iniciar sesión.");
    document.querySelector("#formRegistro").reset();

    // Redirigir a pestaña Login
    const tabLoginBtn = document.querySelector("#login-tab");
    if (tabLoginBtn) {
        const tab = new bootstrap.Tab(tabLoginBtn);
        tab.show();
    }
}

function logout() {
    localStorage.removeItem("usuarioLogueado");
    usuarioActual = null;
    mostrarLogin();
}

function mostrarDashboard() {
    document.querySelector("#loginSection").style.display = "none";
    document.querySelector("#mainContent").style.display = "block";

    document.querySelector("#btnLogin").style.display = "none";
    document.querySelector("#btnLogout").style.display = "block";
    document.querySelector("#btnAgregar").style.display = "block";

    filtrarPeliculas();
    renderizarCarrusel(peliculas);
}

function mostrarLogin() {
    document.querySelector("#loginSection").style.display = "flex";
    document.querySelector("#mainContent").style.display = "none";

    document.querySelector("#btnLogin").style.display = "block";
    document.querySelector("#btnLogout").style.display = "none";
    document.querySelector("#btnAgregar").style.display = "none";
}


// ==================== CRUD PELÍCULAS ==================== //
function renderizarPeliculas(lista) {
    const grid = document.getElementById("gridPeliculas");
    const sinResultados = document.getElementById("sinResultados");
    grid.innerHTML = "";

    if (lista.length === 0) {
        sinResultados.style.display = "block";
        return;
    }

    sinResultados.style.display = "none";

    lista.forEach(peli => {
        const col = document.createElement("div");
        col.className = "col-12 col-sm-6 col-md-4 col-lg-3";
        col.innerHTML = `
            <div class="movie-card">
                <img src="${peli.imagen}" class="movie-image" alt="${peli.titulo}" onerror="this.src='https://via.placeholder.com/300x400?text=Sin+Imagen'">
                <div class="movie-content">
                    <h5 class="movie-title">${peli.titulo}</h5>
                    <div><span class="movie-genre">${peli.genero}</span></div>
                    <p class="movie-meta"><strong>Dir:</strong> ${peli.director} (${peli.ano})</p>
                    <p class="movie-rating"><i class="bi bi-star-fill"></i> ${peli.calificacion} / 10</p>
                    <p class="movie-description">${peli.descripcion}</p>
                    <div class="movie-actions">
                        <button class="btn btn-sm btn-info" onclick="verDetalles(${peli.id})">
                            <i class="bi bi-eye"></i> Ver
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="prepararModalEditar(${peli.id})">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="eliminarPelicula(${peli.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        grid.appendChild(col);
    });
}

function renderizarCarrusel(lista) {
    const carrusel = document.getElementById("carouselMovies");
    if (!carrusel) return;
    carrusel.innerHTML = "";

    // Muestra hasta 6 películas en el slider superior
    const recientes = [...lista].reverse().slice(0, 6);

    recientes.forEach(peli => {
        const card = document.createElement("div");
        card.className = "slider-movie-card";
        card.onclick = () => verDetalles(peli.id);
        card.innerHTML = `
            <img src="${peli.imagen}" alt="${peli.titulo}" onerror="this.src='https://via.placeholder.com/180x250?text=Sin+Imagen'">
            <div class="slider-movie-info">
                <h6>${peli.titulo}</h6>
                <small class="text-muted">${peli.genero}</small>
            </div>
        `;
        carrusel.appendChild(card);
    });
}

function scrollSlider(direction) {
    const carrusel = document.getElementById("carouselMovies");
    if (carrusel) {
        carrusel.scrollBy({ left: direction * 220, behavior: "smooth" });
    }
}

function prepararModalAgregar() {
    idPeliculaEditar = null;
    document.getElementById("modalTitulo").textContent = "Agregar Película";
    document.getElementById("formPelicula").reset();
}

function prepararModalEditar(id) {
    const peli = peliculas.find(p => p.id === id);
    if (!peli) return;

    idPeliculaEditar = id;
    document.getElementById("modalTitulo").textContent = "Editar Película";

    document.getElementById("inputTitulo").value = peli.titulo;
    document.getElementById("inputGenero").value = peli.genero;
    document.getElementById("inputDirector").value = peli.director;
    document.getElementById("inputAno").value = peli.ano;
    document.getElementById("inputCalificacion").value = peli.calificacion;
    document.getElementById("inputDescripcion").value = peli.descripcion;
    document.getElementById("inputImagen").value = peli.imagen;

    if (modalPeliculaBS) {
        modalPeliculaBS.show();
    }
}

function guardarPelicula() {
    const titulo = document.getElementById("inputTitulo").value.trim();
    const genero = document.getElementById("inputGenero").value;
    const director = document.getElementById("inputDirector").value.trim();
    const ano = parseInt(document.getElementById("inputAno").value);
    const calificacion = parseFloat(document.getElementById("inputCalificacion").value);
    const descripcion = document.getElementById("inputDescripcion").value.trim();
    const imagen = document.getElementById("inputImagen").value.trim();

    if (!titulo || !genero || !director || isNaN(ano) || isNaN(calificacion) || !descripcion || !imagen) {
        alert("Por favor completa todos los campos del formulario.");
        return;
    }

    if (idPeliculaEditar === null) {
        // AGREGAR
        const nuevaPelicula = {
            id: Date.now(),
            titulo,
            genero,
            director,
            ano,
            calificacion,
            descripcion,
            imagen
        };
        peliculas.push(nuevaPelicula);
    } else {
        // EDITAR
        peliculas = peliculas.map(p => {
            if (p.id === idPeliculaEditar) {
                return { ...p, titulo, genero, director, ano, calificacion, descripcion, imagen };
            }
            return p;
        });
    }

    guardarPeliculasStorage();
    filtrarPeliculas();
    renderizarCarrusel(peliculas);

    if (modalPeliculaBS) {
        modalPeliculaBS.hide();
    }
}

function eliminarPelicula(id) {
    if (confirm("¿Estás seguro de que deseas eliminar esta película?")) {
        peliculas = peliculas.filter(p => p.id !== id);
        guardarPeliculasStorage();
        filtrarPeliculas();
        renderizarCarrusel(peliculas);
    }
}

function verDetalles(id) {
    const peli = peliculas.find(p => p.id === id);
    if (!peli) return;

    document.getElementById("detallesTitulo").textContent = peli.titulo;
    document.getElementById("detallesImagen").src = peli.imagen;
    document.getElementById("detallesGenero").textContent = peli.genero;
    document.getElementById("detallesDirector").textContent = peli.director;
    document.getElementById("detallesAno").textContent = peli.ano;
    document.getElementById("detallesCalificacion").textContent = peli.calificacion;
    document.getElementById("detallesDescripcion").textContent = peli.descripcion;

    if (modalDetallesBS) {
        modalDetallesBS.show();
    }
}


// ==================== BÚSQUEDA Y FILTRADO ==================== //
function filtrarPeliculas() {
    const texto = document.getElementById("inputBuscar").value.toLowerCase().trim();
    const generoSel = document.getElementById("selectGenero").value;

    const filtradas = peliculas.filter(peli => {
        const coincideTexto = peli.titulo.toLowerCase().includes(texto) || peli.director.toLowerCase().includes(texto);
        const coincideGenero = generoSel === "" || peli.genero === generoSel;
        return coincideTexto && coincideGenero;
    });

    renderizarPeliculas(filtradas);
}