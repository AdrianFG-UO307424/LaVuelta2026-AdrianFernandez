
class Etapa {
    constructor() {
        this.xml = null;

        document.getElementById("archivoXML").addEventListener("change", () => {
            this.cargarArchivo();
        });
    }

    cargarArchivo() {
        const archivo = document.getElementById("archivoXML").files[0];

        if (!archivo) {
            return;
        }

        const lector = new FileReader();

        lector.onload = (evento) => {
            this.xml = new DOMParser().parseFromString(
                evento.target.result,
                "application/xml"
            );

            this.procesarXML();
        };

        lector.readAsText(archivo);
    }

    procesarXML() {
        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();

        const cargadorKML = new CargadorKML();
        cargadorKML.leerArchivoKML();

        this.limpiarSelector();
    }
    actualizarTitulo() {
        const numero = this.xml.getElementsByTagName("numero")[0].textContent;
        const salida = this.xml.getElementsByTagName("ciudad_inicio")[0].textContent;
        const meta = this.xml.getElementsByTagName("ciudad_fin")[0].textContent;
        const fecha = this.xml.getElementsByTagName("fecha")[0].textContent;

        document.querySelector("main > h2").textContent =
            "Etapa " + numero + ": " + salida + " a " + meta + " (" + fecha + ")";
    }

    generarInformacionGeneral() {
        const obtener = (elemento, etiqueta) =>
            elemento.getElementsByTagName(etiqueta)[0].textContent;

        const salida = this.xml.getElementsByTagName("salida")[0];
        const meta = this.xml.getElementsByTagName("meta")[0];

        const coordenadas = (lugar) => {
            return obtener(lugar, "latitud_geo") + "° N, " +
                obtener(lugar, "longitud_geo") + "° E, " +
                obtener(lugar, "altitud") + " m";
        };

        const seccion = $("<section></section>").addClass("datos-etapa");
        seccion.append($("<h3></h3>").text("Datos"));

        const lista = $("<ul></ul>");

        const datos = [
            "Longitud: " + obtener(this.xml, "longitud") + " km",
            "Desnivel: " + obtener(this.xml, "desnivel") + " m",
            "Tiempo del ganador: " + obtener(this.xml, "tiempo_ganador"),
            "Coordenadas de salida: " + coordenadas(salida),
            "Coordenadas de meta: " + coordenadas(meta)
        ];

        datos.forEach(dato => {
            lista.append($("<li></li>").text(dato));
        });

        seccion.append(lista);
        seccion.append($("<h4></h4>").text("Referencias"));

        const listaReferencias = $("<ul></ul>");
        const referencias = this.xml.getElementsByTagName("referencia");

        const nombresReferencias = [
            "Información sobre Alcossebre",
            "Información sobre Castelló",
            "Información oficial de la etapa 6"
        ];

        Array.from(referencias).forEach((referencia, indice) => {
            const valor = referencia.textContent.trim();
            const elemento = $("<li></li>");

            if (valor.startsWith("https://") || valor.startsWith("http://")) {
                const enlace = $("<a></a>").attr({
                    href: valor,
                    target: "_blank",
                    rel: "noopener noreferrer"
                }).text(nombresReferencias[indice]);

                elemento.append(enlace);
            } else {
                elemento.text(valor);
            }

            listaReferencias.append(elemento);
        });

        seccion.append(listaReferencias);
        $("main > h2").after(seccion);
    }

    generarClasificaciones() {
        const seccion = $("<section></section>")
            .addClass("clasificaciones-etapa");

        seccion.append($("<h3></h3>").text("Clasificaciones"));

        const clasificaciones = [
            {
                etiqueta: "clasificacion_etapa",
                titulo: "Clasificación de etapa",
                participante: "clasificado",
                nombre: "corredor"
            },
            {
                etiqueta: "clasificacion_general",
                titulo: "Clasificación general",
                participante: "clasificado",
                nombre: "corredor"
            },
            {
                etiqueta: "clasificacion_equipos",
                titulo: "Clasificación general por equipos",
                participante: "equipo",
                nombre: "nombre_equipo"
            }
        ];

        clasificaciones.forEach(clasificacion => {
            seccion.append($("<h4></h4>").text(clasificacion.titulo));

            const lista = $("<ol></ol>");
            const grupo = this.xml.getElementsByTagName(clasificacion.etiqueta)[0];
            const participantes = grupo.getElementsByTagName(
                clasificacion.participante
            );

            Array.from(participantes).forEach(participante => {
                const posicion = participante.getElementsByTagName("posicion")[0].textContent;
                const nombre = participante.getElementsByTagName(
                    clasificacion.nombre
                )[0].textContent;

                const diferencia = participante.getElementsByTagName(
                    "diferencia_tiempo"
                )[0];

                const elemento = $("<li></li>")
                    .attr("value", posicion)
                    .text(nombre);

                if (diferencia) {
                    elemento.append(
                        " (+" + diferencia.textContent + ")"
                    );
                }

                lista.append(elemento);
            });

            seccion.append(lista);
        });

        $("main > section.datos-etapa").after(seccion);
    }

    generarMultimedia() {
        const seccion = $("<section></section>");
        seccion.append($("<h3></h3>").text("Multimedia"));

        const fotografias = this.xml.getElementsByTagName("fotografia");

        Array.from(fotografias).forEach(fotografia => {
            const imagen = $("<img>").attr({
                src: fotografia.textContent.trim(),
                alt: "Mapa del recorrido de la etapa"
            });

            seccion.append(imagen);
        });

        const videos = this.xml.getElementsByTagName("video");

        Array.from(videos).forEach(video => {
            const elemento = $("<video></video>").attr({
                controls: true,
                width: 640,
                height: 480
            });

            const fuente = $("<source>").attr({
                src: video.textContent.trim(),
                type: "video/mp4"
            });

            elemento.append(fuente);
            seccion.append(elemento);
        });

        const sonidos = this.xml.getElementsByTagName("sonido");

        Array.from(sonidos).forEach(sonido => {
            const audio = $("<audio></audio>").attr("controls", true);

            const fuente = $("<source>").attr({
                src: sonido.textContent.trim(),
                type: "audio/mpeg"
            });

            audio.append(fuente);
            seccion.append(audio);
        });

        $("main > section.clasificaciones-etapa").after(seccion);
    }

    generarAltimetria() {
        const seccion = $("<section></section>");

        seccion.append($("<h3></h3>").text("Altimetría"));

        const imagen = $("<img>").attr({
            src: "xml/altimetria.svg",
            alt: "Gráfico de altimetría de la etapa 6"
        });

        seccion.append(imagen);
        $("main").append(seccion);
    }

    limpiarSelector() {

        document.querySelector("main > p.instrucciones").remove();
        document.querySelector("main > ol").remove();

    }
}

class CargadorKML {
    constructor() {
        this.ruta_kml = "xml/etapa.kml";
        this.xml = null;
        this.puntos_kml = [];
        this.salida = null;
    }

    async leerArchivoKML() {
        try {
            const respuesta = await fetch(this.ruta_kml);

            if (!respuesta.ok) {
                throw new Error("Error al cargar el archivo KML");
            }

            const texto = await respuesta.text();

            this.xml = new DOMParser().parseFromString(
                texto,
                "application/xml"
            );

            this.procesarArchivoKML();
            this.insertarCapaKML();

        } catch (error) {
            console.error("Error al leer el KML:", error);
        }
    }

    procesarArchivoKML() {
        const namespace = "http://www.opengis.net/kml/2.2";

        const linea = this.xml.getElementsByTagNameNS(namespace, "LineString")[0];
        const coordenadas = linea.getElementsByTagNameNS(namespace, "coordinates")[0].textContent.trim();

        this.puntos_kml = coordenadas.split(/\s+/).map(punto => {
            const [longitud, latitud] = punto.split(",").map(Number);
            return [latitud, longitud];
        });

        const marcadores = this.xml.getElementsByTagNameNS(namespace, "Placemark");

        const marcadorSalida = Array.from(marcadores).find(marcador => {
            const nombre = marcador.getElementsByTagNameNS(namespace, "name")[0];
            return nombre && nombre.textContent.trim() === "Salida - Alcossebre";
        });

        const puntoSalida = marcadorSalida.getElementsByTagNameNS(namespace, "Point")[0];
        const coordenadasSalida = puntoSalida.getElementsByTagNameNS(namespace, "coordinates")[0].textContent.trim();

        const [longitudSalida, latitudSalida] = coordenadasSalida.split(",").map(Number);

        this.salida = [latitudSalida, longitudSalida];
    }

    insertarCapaKML() {
        const titulo = $("<h3></h3>").text("Mapa dinámico");
        const contenedor = $("<div></div>").attr("id", "mapa-etapa");

        $("main").append(titulo, contenedor);

        const mapa = L.map("mapa-etapa").setView(this.salida, 10);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(mapa);

        L.marker(this.salida)
            .addTo(mapa)
            .bindPopup("Salida: Alcossebre");

        const recorrido = L.polyline(this.puntos_kml, {
            color: "red",
            weight: 4
        }).addTo(mapa);

        mapa.fitBounds(recorrido.getBounds());
    }
}

const etapa = new Etapa();
