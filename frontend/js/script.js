// Base de datos de los 4 planes
const planesNutricionales = {
    "deporte": {
        titulo: "Plan Nutrición Deportiva",
        imagen: "img/deporte.png",
        descripcion: "Optimización del rendimiento, recomposición corporal y pauta alimenticia adaptada a tu disciplina deportiva.",
        precio: 45000
    },
    "peso": {
        titulo: "Programa Pérdida de Peso",
        imagen: "img/perdida_peso.png",
        descripcion: "Evaluación antropométrica completa y pauta alimenticia hipocalórica personalizada para lograr una reducción sostenida sin efecto rebote.",
        precio: 35000
    },
    "metabolico": {
        titulo: "Plan Control Metabólico",
        imagen: "img/metabolico.png",
        descripcion: "Abordaje clínico especializado para el manejo de diabetes tipo 2, hipertensión arterial y resistencia a la insulina.",
        precio: 40000
    },
    "vegetariano": {
        titulo: "Plan Vegetariano / Vegano",
        imagen: "img/vegetariano.png",
        descripcion: "Transición nutricional segura, pautas basadas en plantas para asegurar proteínas completas y control analítico de micronutrientes.",
        precio: 35000
    }
};

let precioBasePlan = 45000;

// Cargar automáticamente según la URL o la selección
function inicializarDetallePlan() {
    const selector = document.getElementById("selector-plan");
    if (!selector) return;

    // Leer el parámetro ?plan= de la URL si viene desde productos.html
    const urlParams = new URLSearchParams(window.location.search);
    const planURL = urlParams.get('plan');

    if (planURL && planesNutricionales[planURL]) {
        selector.value = planURL;
    }

    // Aplicar los cambios en pantalla
    cambiarPlan();
}

function cambiarPlan() {
    const selectPlan = document.getElementById("selector-plan");
    if (!selectPlan) return;

    const planClave = selectPlan.value;
    const planSeleccionado = planesNutricionales[planClave];

    if (planSeleccionado) {
        document.getElementById("plan-titulo").innerText = planSeleccionado.titulo;
        document.getElementById("plan-imagen").src = planSeleccionado.imagen;
        document.getElementById("plan-imagen").alt = planSeleccionado.titulo;
        document.getElementById("plan-descripcion").innerText = planSeleccionado.descripcion;
        document.getElementById("precio-unitario").innerText = planSeleccionado.precio.toLocaleString("es-CL");

        precioBasePlan = planSeleccionado.precio;
        calcularTotalServicio();
    }
}

function calcularTotalServicio() {
    const selectCantidad = document.getElementById("cantidad-sesiones");
    const spanTotal = document.getElementById("total-calculado");
    const msgDescuento = document.getElementById("mensaje-descuento");

    if (!selectCantidad || !spanTotal) return;

    let cantidad = parseInt(selectCantidad.value);
    let total = precioBasePlan * cantidad;

    if (cantidad === 4) {
        total = total * 0.90; // 10% Descuento
        msgDescuento.style.display = "block";
    } else {
        msgDescuento.style.display = "none";
    }

    spanTotal.innerText = Math.round(total).toLocaleString("es-CL");
}


window.addEventListener("DOMContentLoaded", inicializarDetallePlan);