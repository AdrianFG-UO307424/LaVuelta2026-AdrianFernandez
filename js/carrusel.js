
class Carrusel {
    constructor() {
        this.busqueda = "lavuelta2026,vuelta2026"; this.actual = 0;
        this.maximo = 4;
    }

    getFotografias() {
        $.ajax({
            url: "https://www.flickr.com/services/feeds/photos_public.gne",
            dataType: "jsonp",
            jsonp: "jsoncallback",
            data: {
                tags: this.busqueda,
                tagmode: "any",
                format: "json"
            }
        })


            .done((datos) => {
                this.datos = datos;
                this.procesarJSONFotografias();
                this.mostrarFotografias();
            })
            .fail(() => {
                console.error("No se pudieron obtener las fotografías de Flickr.");
            });
    }

    procesarJSONFotografias() {
        this.fotografias = [];

        this.datos.items.forEach(foto => {
            if (this.fotografias.length < 5 &&
                !this.fotografias.some(anterior => anterior.enlace === foto.link)) {

                this.fotografias.push({
                    titulo: foto.title,
                    imagen: foto.media.m.replace("_m.", "_z."),
                    enlace: foto.link
                });
            }
        });
    }

    mostrarFotografias() {
        if (this.fotografias.length === 0) {
            return;
        }

        const articulo = $("<article></article>");
        const titulo = $("<h2></h2>").text("Instantáneas de LaVuelta");

        const imagen = $("<img>").attr({
            src: this.fotografias[0].imagen,
            alt: this.fotografias[0].titulo || "Fotografía de La Vuelta 2026"
        });

        this.imagen = imagen;

        articulo.append(titulo, imagen);

        const seccionNoticias = $("#noticias");

        if (seccionNoticias.length > 0) {
            seccionNoticias.before(articulo);
        } else {
            $("main").append(articulo);
        }

        this.maximo = this.fotografias.length - 1;

        setInterval(this.cambiarFotografia.bind(this), 3000);

    }

    cambiarFotografia() {
        if (this.actual < this.maximo) {
            this.actual++;
        } else {
            this.actual = 0;
        }

        this.imagen.attr({
            src: this.fotografias[this.actual].imagen,
            alt: this.fotografias[this.actual].titulo || "Fotografía de La Vuelta 2026"
        });
    }
}

const carrusel = new Carrusel();
carrusel.getFotografias();