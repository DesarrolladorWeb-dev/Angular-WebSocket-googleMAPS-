import { Marcador } from "./marcardor";

export class Mapa {
  // la [] va tener una gran cantidad de llaves y esa llave key va a ser un string
  //   y  dos puntos y el valor que va a tener el objeto sera de tipo Marcaaor
  public marcadores: Marcador[] = [];
  constructor() {}

  getMarcadores() {
    return this.marcadores;
  }
  agregarMarcador(marcador: Marcador) {
    this.marcadores.push(marcador);
    // this.marcadores[marcador.id] = marcador;
  }

  borrarMarcador(id: string) {
    this.marcadores = this.marcadores.filter((mark) => mark.id !== id);
    return this.marcadores;
    // delete this.marcadores[id];
    // return this.getMarcadores();
  }

  moverMarcador(marcador: Marcador) {
    for (const i in this.marcadores) {
      if (this.marcadores[i].id === marcador.id) {
        this.marcadores[i].lat = marcador.lat;
        this.marcadores[i].lng = marcador.lng;
        break;
      }
    }

    // this.marcadores[marcador.id].lng = marcador.lng;
    // this.marcadores[marcador.id].lat = marcador.lat;
  }
}
