
class Ciudad {
    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
        this.poblacion = null;
        this.coordenadas = null;
    }

    rellenarAtributos() {
        this.poblacion = 2310;
        this.coordenadas = "40.2447° N, 0.2756° E";
    }

    getCiudad() {
        return this.nombre;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return "<ul><li>Gentilicio: " + this.gentilicio +
            "</li><li>Población: " + this.poblacion +
            " habitantes</li></ul>";
    }

    escribeCoordenadas() {
        const seccion = document.querySelector("main > section");
        const parrafo = document.createElement("p");

        parrafo.textContent = "Coordenadas: " + this.coordenadas;
        seccion.appendChild(parrafo);
    }

    getMeteorologia() {
        $.ajax({
            url: "https://api.openweathermap.org/data/2.5/weather",
            method: "GET",
            dataType: "xml",
            data: {
                lat: 40.2447,
                lon: 0.2756,
                appid: "c2d2559e1b6ee709e64c11ea7d333931",
                mode: "xml",
                units: "metric",
                lang: "es"
            }
        })

            .done((datos) => {
                this.xml = datos;
                this.procesarXML();
                this.mostrarMeteorologia();
            })
            .fail((respuesta) => {
                console.error("Error al obtener los datos meteorológicos:", respuesta.status);
            });
    }

    procesarXML() {
        const datos = $(this.xml);

        this.meteorologia = {
            temperatura: datos.find("temperature").attr("value"),
            sensacion: datos.find("feels_like").attr("value"),
            humedad: datos.find("humidity").attr("value"),
            presion: datos.find("pressure").attr("value"),
            velocidadViento: datos.find("wind speed").attr("value"),
            direccionViento: datos.find("wind direction").attr("name"),
            salidaSol: datos.find("city sun").attr("rise"),
            puestaSol: datos.find("city sun").attr("set"),
            icono: datos.find("weather").attr("icon")
        };
    }

    mostrarMeteorologia() {
        const datos = this.meteorologia;

        const fecha = new Date().toLocaleDateString("es-ES");

        const seccion = $("<section></section>");

        const titulo = $("<h3></h3>").text(
            "El tiempo meteorológico hoy (" + fecha + ")"
        );
        seccion.append(titulo);

        const icono = $("<img>").attr({
            src: "https://openweathermap.org/img/wn/" + datos.icono + "@2x.png",
            alt: "Icono del tiempo meteorológico actual"
        });
        seccion.append(icono);

        const lista = $("<ul></ul>");

        lista.append($("<li></li>").text("Temperatura: " + datos.temperatura + " °C"));
        lista.append($("<li></li>").text("Sensación térmica: " + datos.sensacion + " °C"));
        lista.append($("<li></li>").text("Humedad: " + datos.humedad + " %"));
        lista.append($("<li></li>").text("Presión atmosférica: " + datos.presion + " hPa"));
        lista.append($("<li></li>").text("Velocidad del viento: " + datos.velocidadViento + " m/s"));
        lista.append($("<li></li>").text("Dirección del viento: " + datos.direccionViento));

        const salida = new Date(datos.salidaSol).toLocaleTimeString(
            "es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" }
        );

        const puesta = new Date(datos.puestaSol).toLocaleTimeString(
            "es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" }
        );

        lista.append($("<li></li>").text("Salida del sol: " + salida));
        lista.append($("<li></li>").text("Puesta del sol: " + puesta));

        seccion.append(lista);

        $("main").append(seccion);
    }
}

const ciudad = new Ciudad("Alcossebre", "España", "alcosebrero");
ciudad.rellenarAtributos();

const seccion = document.createElement("section");

const titulo = document.createElement("h3");
titulo.textContent = ciudad.getCiudad() + " - " + ciudad.getPais();
seccion.appendChild(titulo);

seccion.insertAdjacentHTML("beforeend", ciudad.getInformacionSecundaria());

const encabezado = document.querySelector("main > h2");
encabezado.insertAdjacentElement("afterend", seccion);

ciudad.escribeCoordenadas();

ciudad.getMeteorologia();