import { useMemo } from "react";
import { useApp } from "./AppContext";
import { useAmigos } from "./AmigosContext";
import { localDay } from "./model";
import { useNow } from "./useNow";
import { Desde, desdeElDia1 } from "./progreso/desde";
import { DiaPolvo, Rachas, semanas12Polvo } from "./progreso/dias";
import { Hechos, hechosDe } from "./progreso/logros";
import { RatingMesa, ratings } from "./progreso/mesas";
import { Nivel, nivelDe } from "./progreso/nivel";
import { polvoSemana, totalPolvo } from "./progreso/polvo";
import { rachaDeVisitas } from "./progreso/visitas";

export type Progreso = {
  hoy: string;
  puntos: number;
  nivel: Nivel;
  semanas12: DiaPolvo[]; // V2/J: medido en polvo estelar
  rachas: Rachas;
  puntosSemana: number;
  desde: Desde;
  mesas: RatingMesa[];
  hechos: Hechos;
};

// Todo el progreso (spec E §9). Se recalcula cuando cambian los datos o el día.
export function useProgreso(): Progreso {
  const { data } = useApp();
  const { cuantos } = useAmigos();
  const now = useNow();
  const hoy = localDay(new Date(now));
  return useMemo(() => {
    // V2/J: puntos, racha y semana salen del polvo estelar.
    const puntos = totalPolvo(data);
    const desde = desdeElDia1(data, now);
    return {
      hoy,
      puntos,
      nivel: nivelDe(puntos),
      semanas12: semanas12Polvo(data, now),
      rachas: rachaDeVisitas(data, now),
      puntosSemana: polvoSemana(data, now),
      desde,
      mesas: ratings(data, now),
      hechos: hechosDe(data, now, cuantos),
    };
  }, [data, hoy, cuantos]);
}
