// Dónde está la pastilla del polvo en pantalla, para que la guía del Espacio
// haga volar el «+3» hasta ella. La pastilla se registra al montarse y la guía
// la mide cuando lo necesita; sin pastilla (o sin medida) se usa un destino de
// respaldo.
export type Caja = { x: number; y: number; w: number; h: number };
type Medir = () => Promise<Caja | null>;

let medir: Medir | null = null;

export const registrarPastilla = (f: Medir | null) => {
  medir = f;
};

export const posicionPastilla = (): Promise<Caja | null> =>
  medir ? medir() : Promise.resolve(null);
