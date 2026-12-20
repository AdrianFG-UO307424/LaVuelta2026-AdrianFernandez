
class Ciclista {
    constructor(dorsal, nombre, apellidos, fechaNacimiento, nacionalidad, nacionalidadCodigo) {
        this.dorsal = dorsal;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fechaNacimiento = fechaNacimiento;
        this.nacionalidad = nacionalidad;
        this.nacionalidadCodigo = nacionalidadCodigo;
    }

    getNombreCompleto() {
        return this.nombre + " – " + this.apellidos;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return this.fechaNacimiento + ", " + this.nacionalidad;
    }
}


class Equipo {
    constructor(nombre, codigoUCI, pais) {
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;
        this.director = null;
        this.categoria = null;
        this.paginaWeb = null;
        this.alineacion = [];
    }

    rellenarAtributos() {
        this.director = "Alexandr Shefer";
        this.categoria = "UCI WorldTeam";
        this.paginaWeb = "https://www.lavuelta.es/es/equipo/XAT/xds-astana-team";
    }

    datosBasicos() {
        return this.nombre + " - " + this.codigoUCI;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return "<ul><li>Director deportivo: " + this.director +
            "</li><li>Categoría: " + this.categoria +
            "</li></ul>";
    }

    getPaginaWeb() {
        const seccion = document.querySelector("main > section");
        const parrafo = document.createElement("p");
        const enlace = document.createElement("a");

        enlace.href = this.paginaWeb;
        enlace.textContent = "Página web del equipo";

        parrafo.appendChild(enlace);
        seccion.appendChild(parrafo);
    }

    async leerEquipo() {
        const respuesta = await fetch("js/lavuelta.json");
        const datos = await respuesta.json();

        const equipo = datos.equipos.find(e => e.codigo_uci === this.codigoUCI);

        this.alinearCiclistas(equipo.corredores);
    }

    async leerEquipo() {
        const respuesta = await fetch("js/recursos/lavuelta.json");
        const datos = await respuesta.json();

        const equipo = datos.equipos.find(e => e.codigo_uci === this.codigoUCI);

        this.alinearCiclistas(equipo.corredores);
        this.mostrarAlineacion();
    }

    alinearCiclistas(corredores) {
        corredores.forEach(corredor => {
            const ciclista = new Ciclista(
                corredor.dorsal,
                corredor.nombre,
                corredor.apellidos,
                corredor.fecha_nacimiento,
                corredor.nacionalidad,
                corredor.nacionalidad_codigo
            );

            this.alineacion.push(ciclista);
        });
    }

    mostrarAlineacion() {
        const seccion = document.querySelector("main > section:last-of-type");

        this.alineacion.sort((a, b) => a.getDorsal() - b.getDorsal());

        this.alineacion.forEach(ciclista => {
            const articulo = "<article>" +
                "<h4>" + ciclista.getNombreCompleto() + "</h4>" +
                '<img src="multimedia/icono_ciclista.png" alt="Icono de ciclista genérico" />' +
                "<p>" + ciclista.getDorsal() + "</p>" +
                "<p>" + ciclista.getInformacionAdicional() + "</p>" +
                "</article>";

            seccion.insertAdjacentHTML("beforeend", articulo);
        });
    }

}

const equipo = new Equipo("XDS Astana Team", "XAT", "Kazajistán");
equipo.rellenarAtributos();

const seccion = document.createElement("section");

const titulo = document.createElement("h3");
titulo.textContent = equipo.datosBasicos() + " - " + equipo.getPais();
seccion.appendChild(titulo);

seccion.insertAdjacentHTML("beforeend", equipo.getInformacionSecundaria());

const encabezado = document.querySelector("main > h2");
encabezado.insertAdjacentElement("afterend", seccion);

equipo.getPaginaWeb();

equipo.leerEquipo();