
class Formulario {

    constructor() {
        this.puntuacion = 0;

        const boton = document.querySelector('button[type="submit"]');

        boton.addEventListener("click", (event) => {
            this.analizar(event);
        });
    }



    analizar(event) {
        event.preventDefault();

        const form = event.target.closest("form");
        this.puntuacion = 0;

        this.dureza = form.querySelector('input[name="dificultad"]').value;
        this.descripcion = form.querySelector('textarea[name="descripcion"]').value;
        this.usuario = form.querySelector('input[name="participante"]').value;

        // Número de etapa
        if (form.querySelector('input[name="numero_etapa"]').value === "6") {
            this.puntuacion++;
        }

        // Fecha de la etapa
        if (form.querySelector('input[name="fecha_etapa"]').value === "2026-08-27") {
            this.puntuacion++;
        }

        // Lugar de salida
        if (form.querySelector('select[name="lugar_salida"]').value === "Alcossebre") {
            this.puntuacion++;
        }

        // Lugar de llegada
        if (form.querySelector('select[name="lugar_llegada"]').value === "Castelló") {
            this.puntuacion++;
        }

        // Tipo de etapa
        const tipo = form.querySelector('input[name="tipo_etapa"]:checked');

        if (tipo && tipo.value === "Media montaña") {
            this.puntuacion++;
        }

        // Hitos presentes en la etapa
        const hito = form.querySelector('input[name="hitos"]:checked');

        if (hito && (hito.value === "Puerto de montaña" ||
            hito.value === "Sprint intermedio")) {
            this.puntuacion++;
        }

        // Longitud de la etapa
        if (form.querySelector('input[name="longitud"]').value === "177.5") {
            this.puntuacion++;
        }

        // Desnivel acumulado
        if (form.querySelector('input[name="desnivel"]').value === "3094") {
            this.puntuacion++;
        }

        this.calificar();
    }



    calificar() {
        const form = document.querySelector("main form");
        let parrafo = document.querySelector("#resultado");

        if (parrafo === null) {
            parrafo = document.createElement("p");
            parrafo.id = "resultado";
            form.insertAdjacentElement("afterend", parrafo);
        }

        parrafo.textContent = this.usuario + " has obtenido " +
            this.puntuacion + " puntos, la dureza que has asignado " +
            "a la etapa es " + this.dureza +
            " y tu descripción " + this.descripcion;
    }
}

const formulario = new Formulario();