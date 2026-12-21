class Buscador {
    constructor() {
        const lupa = document.querySelector("search label img");
        const campo = document.querySelector('search input[type="search"]');

        lupa.addEventListener("click", this.buscar.bind(this));

        campo.addEventListener("keypress", (event) => {
            if (event.key === "Enter") {
                this.buscar();
            }
        });
    }

    buscar() {
        this.limpiar_busqueda();

        const resultados = [];

        const texto = document.querySelector('search input[type="search"]').value;

        if (texto === "") {
            return;
        }

        const regexp = new RegExp(texto, "gi");

        const arbol = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT
        );

        let nodo = arbol.nextNode();

        while (nodo !== null) {
            regexp.lastIndex = 0;

            if (regexp.test(nodo.textContent) &&
                !nodo.parentElement.closest("script, style, select, textarea")) {
                resultados.push(nodo);
            }

            nodo = arbol.nextNode();
        }

        resultados.forEach(nodo => {
            const partes = nodo.textContent.split(new RegExp(`(${texto})`, "gi"));

            nodo.replaceWith(...partes.map((parte, indice) => {
                if (indice % 2 === 0) {
                    return document.createTextNode(parte);
                }

                const marca = document.createElement("mark");
                marca.textContent = parte;

                return marca;
            }));
        });

        const primeraCoincidencia = document.querySelector("mark");

        if (primeraCoincidencia !== null) {
            primeraCoincidencia.scrollIntoView();
        }
    }

    limpiar_busqueda() {
        const marcas = document.querySelectorAll("mark");

        marcas.forEach(marca => {
            const texto = document.createTextNode(marca.textContent);
            marca.replaceWith(texto);
        });

        document.body.normalize();
    }
}

const buscador = new Buscador();