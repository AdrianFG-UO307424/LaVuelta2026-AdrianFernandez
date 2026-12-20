import xml.etree.ElementTree as ET

class Svg:
    def __init__(self, archivo_xml, archivo_svg):
        self.archivo_xml = archivo_xml
        self.archivo_svg = archivo_svg
        self.ns = {'u': 'http://www.uniovi.es'}
        self.arbol = None
        self.raiz = None
        self.x_inicial = 90
        self.x_final = 1130
        self.y_base = 432

    def leer_xml(self):
        self.arbol = ET.parse(self.archivo_xml)
        self.raiz = self.arbol.getroot()
        self.longitud = float(self.raiz.find('u:longitud', self.ns).text)

    def coordenada_x(self, distancia):
        ancho = self.x_final - self.x_inicial
        return self.x_inicial + distancia * ancho / self.longitud

    def coordenada_y(self, altitud):
        return self.y_base - altitud / 4

    def obtener_altitud(self, nodo):
        return float(nodo.find('u:coordenadas/u:altitud', self.ns).text)

    def obtener_distancia(self, nodo):
        return float(nodo.find('u:distancia', self.ns).text)

    def ordenar_por_km(self, elemento):
        return elemento[0]

    def prologo(self, archivo):
        archivo.write('<?xml version="1.0" encoding="UTF-8" ?>\n')
        archivo.write('<svg xmlns="http://www.w3.org/2000/svg" version="2.0" width="1200" height="500">\n')
        archivo.write('    <!-- Fondo blanco -->\n')
        archivo.write('    <rect width="1200" height="500" y="0" fill="white"/>\n')

    def dibujar_escalas(self, archivo):
        for altitud in range(0, 1001, 250):
            y = self.coordenada_y(altitud)
            archivo.write(f'    <line x1="{self.x_inicial}" y1="{y}" x2="{self.x_final}" y2="{y}" '
                          'stroke="#c7cdd2" stroke-width="1" stroke-dasharray="5,5"/>\n')
            archivo.write(f'    <text x="10" y="{y+7}" font-family="Arial" '
                          f'font-size="20" fill="#39444f">{altitud} m</text>\n')

        distancias = []
        for km in range(0, int(self.longitud), 25):
            if self.longitud - km >= 10:
                distancias.append(km)
        distancias.append(self.longitud)
        for distancia in distancias:
            x = self.coordenada_x(distancia)
            km = str(distancia).replace('.', ',')
            archivo.write(f'    <line x1="{x}" y1="{self.y_base}" x2="{x}" '
                          f'y2="{self.y_base+10}" stroke="#39444f" stroke-width="2"/>\n')
            archivo.write(f'    <text x="{x - 5 * len(km) - 17}" y="{self.y_base+40}" '
                          f'font-family="Arial" font-size="21" fill="#39444f">{km} km</text>\n')

    def dibujar_perfil(self, archivo):
        salida = self.raiz.find('u:salida', self.ns)
        meta = self.raiz.find('u:meta', self.ns)
        puntos_altimetria = [(0.0, self.obtener_altitud(salida))]

        nodos = self.raiz.findall('.//u:puerto_montana', self.ns)
        nodos += self.raiz.findall('.//u:sprint', self.ns)
        nodos += self.raiz.findall('.//u:punto_anonimo', self.ns)
        for nodo in nodos:
            puntos_altimetria.append((self.obtener_distancia(nodo), self.obtener_altitud(nodo)))

        puntos_altimetria.append((self.longitud, self.obtener_altitud(meta)))
        puntos_altimetria.sort(key=self.ordenar_por_km)

        puntos_polilinea = [f"{self.x_inicial},{self.y_base}"]
        for distancia, altitud in puntos_altimetria:
            x = self.coordenada_x(distancia)
            y = self.coordenada_y(altitud)
            puntos_polilinea.append(f"{x},{y}")

        puntos_polilinea.append(f"{self.x_final},{self.y_base}")
        puntos_polilinea.append(f"{self.x_inicial},{self.y_base}")
        puntos_str = " ".join(puntos_polilinea)
        archivo.write(f'    <polyline points="{puntos_str}" '
                      'fill="#e34234" stroke="#b30000" stroke-width="2"/>\n')

    def dibujar_puerto(self, archivo, puerto, nombre):
        distancia = self.obtener_distancia(puerto)
        altitud = self.obtener_altitud(puerto)
        x = self.coordenada_x(distancia)
        y = self.coordenada_y(altitud)
        km = str(distancia).replace('.', ',')

        archivo.write(f'    <line x1="{x}" y1="{y-12}" x2="{x}" y2="{self.y_base}" '
                      'stroke="black" stroke-width="2"/>\n')
        archivo.write(f'    <text x="{x-12}" y="{y-25-10*len(nombre)}" style="writing-mode: tb;" '
                      f'font-family="Arial" font-size="20" font-weight="bold" fill="#252532">{nombre}</text>\n')
        archivo.write(f'    <text x="{x+13}" y="{y-180}" style="writing-mode: tb;" '
                      f'font-family="Arial" font-size="21" fill="#902020">km {km} · {int(altitud)} m</text>\n')

    def dibujar_puertos(self, archivo):
        puertos = self.raiz.findall('u:hitos/u:puerto_montana', self.ns)
        self.dibujar_puerto(archivo, puertos[0], "La Serratella")
        self.dibujar_puerto(archivo, puertos[1], "Coll de la Bandereta")
        self.dibujar_puerto(archivo, puertos[3], "El Bartolo")

    def epilogo(self, archivo):
        archivo.write('</svg>\n')

    def generar(self):
        self.leer_xml()
        with open(self.archivo_svg, 'w', encoding='utf-8') as archivo:
            self.prologo(archivo)
            self.dibujar_escalas(archivo)
            self.dibujar_perfil(archivo)
            self.dibujar_puertos(archivo)
            self.epilogo(archivo)

if __name__ == '__main__':
    app = Svg('etapaEsquema.xml', 'altimetria.svg')
    app.generar()
    print("El archivo SVG se ha generado de forma correcta")
