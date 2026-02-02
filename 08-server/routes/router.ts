import { Router, Request, Response } from "express";
import Server from "../classes/server";
import { usuariosConectados } from "../sockets/socket";
import { GraficaData } from "../classes/grafica";
import { Mapa } from "../classes/mapa";

const router = Router();

const mapa = new Mapa();
const lugares = [
  {
    id: "1",
    nombre: "Udemy",
    lat: 37.784679,
    lng: -122.395936,
  },
  {
    id: "2",
    nombre: "Bahía de San Francisco",
    lat: 37.798933,
    lng: -122.377732,
  },
  {
    id: "3",
    nombre: "The Palace Hotel",
    lat: 37.788578,
    lng: -122.401745,
  },
];

// todo los ingresa en objetos independientes en pequeños objetos
mapa.marcadores.push(...lugares);

// GET - Todos los marcadores
router.get("/mapa", (req: Request, res: Response) => {
  res.json(mapa.getMarcadores());
});

//? ESTO ES DE OTRAS CLASES
const grafica = new GraficaData();

// luego el handler
// "/mensajes
router.get("/grafica", (req: Request, res: Response) => {
  res.json(grafica.getDataGrafica());
});

router.post("/grafica", (req: Request, res: Response) => {
  // SOCKET DISPARADO DESDE UN SERVICIO REST

  const mes = req.body.mes;
  // const cuerpo = req.body.cuerpo;

  // const de = req.body.de;
  const unidades = Number(req.body.unidades);
  // const payload = { cuerpo, de };

  grafica.incrementarValores(mes, unidades);

  const server = Server.instance;
  // desde el resp envio informacion a todos los conectados
  // server.io.emit("mensaje-nuevo", payload);
  server.io.emit("cambio-grafica", grafica.getDataGrafica());

  res.json(grafica.getDataGrafica());
});

router.post("/mensajes/:id", (req: Request, res: Response) => {
  const cuerpo = req.body.cuerpo;
  const de = req.body.de;
  const id = req.params.id;

  const payload = {
    de,
    cuerpo,
  };
  // instancia de nuestro server
  const server = Server.instance;

  // mensajeprivado: in mandar el mensaje a una persona en un canal en particular o sala
  server.io.in(id).emit("mensaje-privado", payload);

  // emit : para enviarselo a todo el mundo

  res.json({
    ok: true,
    cuerpo,
    de,
    id,
  });
});

// Servicio para obtener todos los IDs de los usuarios

router.get("/usuarios", async (req: Request, res: Response) => {
  const server = Server.instance;

  try {
    const sockets = await server.io.fetchSockets();
    // nos dara todos los id de los cliente conectados
    const clientes = sockets.map((s) => s.id);

    res.json({
      ok: true,
      clientes,
    });
  } catch (err) {
    res.json({
      ok: false,
      err,
    });
  }
});

// Obtener usuarios y sus nombres
router.get("/usuarios/detalle", (req: Request, res: Response) => {
  res.json({
    ok: true,
    clientes: usuariosConectados.getLista(),
  });
});

export default router;
