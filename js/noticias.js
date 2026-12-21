
class Noticias {
    constructor() {
        this.busqueda = '"Vuelta 2026" | "XDS Astana"';
        this.url = "https://api.thenewsapi.com/v1/news/all";
    }

    async buscar() {
        const apiToken = "IZpjZcgNSioxsJctxjTezIdfuLP8ayhqniR4c90g";

        const parametros = new URLSearchParams({
            api_token: apiToken,
            search: this.busqueda,
            limit: "5"
        });

        try {
            const respuesta = await fetch(this.url + "?" + parametros.toString());

            if (!respuesta.ok) {
                throw new Error("Error HTTP: " + respuesta.status);
            }

            this.datos = await respuesta.json();
            this.procesarInformacion();
            this.mostrarNoticias();

        } catch (error) {
            console.error("Error al obtener las noticias:", error);
        }
    }

    procesarInformacion() {
        this.noticias = [];

        if (!Array.isArray(this.datos.data)) {
            return;
        }

        this.datos.data.forEach(noticia => {
            this.noticias.push({
                titulo: noticia.title,
                entradilla: noticia.description || noticia.snippet,
                enlace: noticia.url
            });
        });
    }

    mostrarNoticias() {
        const seccion = $("<section></section>").attr("id", "noticias");
        const titulo = $("<h2></h2>").text("Noticias");
        const lista = $("<ul></ul>");

        seccion.append(titulo);

        this.noticias.forEach(noticia => {
            const elemento = $("<li></li>");
            const articulo = $("<article></article>");

            const titular = $("<h3></h3>").text(noticia.titulo);
            const entradilla = $("<p></p>").text(noticia.entradilla || "");

            const enlace = $("<a></a>").attr({
                href: noticia.enlace,
                target: "_blank",
                rel: "noopener noreferrer"
            }).text("Leer noticia: " + noticia.titulo);

            articulo.append(titular, entradilla, enlace);
            elemento.append(articulo);
            lista.append(elemento);
        });

        if (this.noticias.length > 0) {
            seccion.append(lista);
        } else {
            seccion.append(
                $("<p></p>").text("No se han encontrado noticias disponibles.")
            );
        }

        $("main").append(seccion);
    }
}

const noticias = new Noticias();
noticias.buscar();