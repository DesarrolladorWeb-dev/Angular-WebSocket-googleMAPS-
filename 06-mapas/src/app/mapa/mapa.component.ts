import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Lugar } from '../interfaces/lugar';
import { HttpClient } from '@angular/common/http';
import { WebsocketService } from '../services/websocket.service';

@Component({
  selector: 'app-mapa',
  standalone: true,
  imports: [],
  templateUrl: './mapa.component.html',
  styles: ``,
})
export class MapaComponent implements OnInit {
  // para tomar el objeto de mapa
  // busco el html map
  @ViewChild('map') mapaElement!: ElementRef;
  map!: google.maps.Map;

  marcadores: google.maps.Marker[] = [];
  infoWindows: google.maps.InfoWindow[] = [];

  private mapLibrary: google.maps.MapsLibrary | null = null;

  constructor(private http: HttpClient, public wsService: WebsocketService) {}

  lugares: Lugar[] = [];
  ngOnInit(): void {
    this.http
      .get('http://localhost:5000/mapa')
      .subscribe((lugares: Lugar[] | any) => {
        this.lugares = lugares;
        this.cargarMapa();
      });

    this.escucharSockets();
  }

  escucharSockets() {
    // marcador-nuevo
    this.wsService.listen('marcador-nuevo').subscribe((marcador: Lugar) => {
      this.agregarMarcador(marcador);
    });

    // marcador-mover
    this.wsService.listen('marcador-mover').subscribe((marcador: Lugar) => {
      for (const i in this.marcadores) {
        if (this.marcadores[i].getTitle() === marcador.id) {
          const latLng = new google.maps.LatLng(marcador.lat, marcador.lng);
          // la posicion que debemos cambiar
          this.marcadores[i].setPosition(latLng);
          break;
        }
      }
    });

    // marcador-borrar
    this.wsService.listen('marcador-borrar').subscribe((id: string) => {
      for (const i in this.marcadores) {
        if (this.marcadores[i].getTitle() === id) {
          // lo borrramos el arreglo
          this.marcadores[i].setMap(null);
          break;
        }
      }
    });
  }

  async cargarMapa() {
    // Cargar la librería de Maps dinámicamente
    this.mapLibrary = (await google.maps.importLibrary(
      'maps'
    )) as google.maps.MapsLibrary;

    const latLng = new google.maps.LatLng(37.784679, -122.395936);

    const mapaOpciones: google.maps.MapOptions = {
      center: latLng,
      zoom: 13,
      mapTypeId: google.maps.MapTypeId.ROADMAP,
    };

    this.map = new google.maps.Map(
      this.mapaElement.nativeElement as HTMLElement,
      mapaOpciones
    );

    // para agregar marcadores al dar click
    this.map.addListener('click', (coors: any) => {
      const nuevoMarcador: Lugar = {
        nombre: 'Nuevo Lugar ',
        lat: coors.latLng.lat(),
        lng: coors.latLng.lng(),
        // necesito un id temporal para saber que marcador se creo o movio
        id: new Date().toISOString(),
      };
      this.agregarMarcador(nuevoMarcador);
      // Eminit evento al socket , agregar marcador
      this.wsService.emitir('marcador-nuevo', nuevoMarcador);
    });

    for (const lugar of this.lugares) {
      this.agregarMarcador(lugar);
    }
  }

  agregarMarcador(marcador: Lugar) {
    // console.log(marcador);
    const latLng = new google.maps.LatLng(marcador.lat, marcador.lng);

    const marker = new google.maps.Marker({
      map: this.map,
      animation: google.maps.Animation.DROP,
      position: latLng,
      draggable: true,
      title: marcador.id,
    });
    this.marcadores.push(marker);

    // info windows
    const contenido = `<b>${marcador.nombre}</b>`;
    const infoWindow = new google.maps.InfoWindow({
      content: contenido,
    });

    this.infoWindows.push(infoWindow);

    google.maps.event.addListener(marker, 'click', () => {
      // cierra todos los elementos
      this.infoWindows.forEach((infoW: any) => infoW.close());
      // y abre el elemento actual
      infoWindow.open(this.map, marker);
    });
    // evento doble click
    google.maps.event.addListener(marker, 'dblclick', (coors: any) => {
      console.log(coors);
      // borrar marcador
      marker.setMap(null);

      // Disparar un evento de socket para borrar el marcador
      this.wsService.emitir('marcador-borrar', marcador.id);
    });

    google.maps.event.addListener(marker, 'drag', (coors: any) => {
      // extraer el lng y lat
      const nuevoMarcador = {
        lat: coors.latLng.lat(),
        lng: coors.latLng.lng(),
        nombre: marcador.nombre,
        id: marcador.id,
      };
      // console.log(nuevoMarcador);
      // Disparar un evento de socket para mover el marcador

      this.wsService.emitir('marcador-mover', nuevoMarcador);
    });
  }
}
