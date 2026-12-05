/**
 * Vista "Normas e Información" — Diseño Google Stitch (FramonPadel).
 */
interface NormasViewProps {
  duracionMinutos?: number;
  onIrAlCalendario: () => void;
}

export function NormasView({
  duracionMinutos = 90,
  onIrAlCalendario,
}: NormasViewProps) {
  return (
    <section
      aria-label="Normas e información"
      className="flex-1 min-h-0 w-full rounded-xl bg-light-surface-container-lowest shadow-2xl border border-light-outline-variant p-3.5 md:p-gutter-xl flex flex-col overflow-hidden gap-3 md:gap-gutter-lg"
    >
      {/* Cabecera fija */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-2.5 md:pb-gutter-md">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-headline text-title-lg md:text-headline-lg text-light-on-surface tracking-tight">
            Normas e información
          </h1>
          <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant">
            Todo lo que necesitas saber para disfrutar de la pista de Cabeza de Framontanos
          </p>
        </div>

        <button
          type="button"
          onClick={onIrAlCalendario}
          className="inline-flex items-center gap-gutter-xs rounded-full bg-brand-gold px-3.5 md:px-gutter-lg py-2 text-brand-espresso shadow-sm hover:bg-brand-amber focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            calendar_month
          </span>
          <span className="font-label text-label-md">Calendario</span>
        </button>
      </div>

      {/* Zona central scrolleable en móvil */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-3 safe-bottom">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-gutter-lg">
        {/* Columna 1: Normas de uso */}
        <article className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded-full bg-brand-gold text-brand-espresso flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                gavel
              </span>
            </div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Normas de la pista
            </h2>
          </div>

          <ul className="flex flex-col gap-gutter-md">
            <li className="flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md text-light-primary mt-gutter-xs shrink-0" aria-hidden="true">
                schedule
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Horario de juego
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  La pista está disponible todos los días en turnos de {duracionMinutos} minutos según el calendario activo.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md text-light-primary mt-gutter-xs shrink-0" aria-hidden="true">
                event_busy
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Cancelación responsable
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Si no puedes asistir, cancela tu turno desde «Mis reservas» para liberar la hora a otros jugadores.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md text-light-primary mt-gutter-xs shrink-0" aria-hidden="true">
                cleaning_services
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Cuidado e higiene
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Utiliza calzado deportivo adecuado para césped artificial y deja la pista recogida al terminar.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md text-light-primary mt-gutter-xs shrink-0" aria-hidden="true">
                lightbulb
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Iluminación y cierre
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Asegúrate de apagar los focos y cerrar la puerta con pestillo al finalizar el último partido.
                </p>
              </div>
            </li>
          </ul>
        </article>

        {/* Columna 2: Información útil */}
        <article className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-10 h-10 rounded-full bg-brand-gold text-brand-espresso flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  location_on
                </span>
              </div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Información útil
              </h2>
            </div>

            <ul className="flex flex-col gap-gutter-md">
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-title-md text-light-primary mt-gutter-xs shrink-0" aria-hidden="true">
                  map
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Ubicación
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Pista de Pádel de Cabeza de Framontanos (Salamanca). Acceso peatonal junto a la zona deportiva.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-title-md text-light-primary mt-gutter-xs shrink-0" aria-hidden="true">
                  vpn_key
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Clave de reserva
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Solo los usuarios con clave vigente pueden confirmar horas. Si necesitas renovar tu código, contacta con el encargado.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-title-md text-light-primary mt-gutter-xs shrink-0" aria-hidden="true">
                  sports_tennis
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Material deportivo
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Cada jugador deberá traer su propia pala y pelotas. La pista cuenta con red reglamentaria instalada.
                  </p>
                </div>
              </li>
            </ul>
          </div>

          <div className="rounded-lg bg-light-surface-container border border-light-outline-variant p-gutter-md flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg text-light-primary shrink-0" aria-hidden="true">
              support_agent
            </span>
            <p className="font-body text-body-sm text-light-on-secondary-container">
              ¿Incidencias con la pista o la luz? Avisa al responsable de FramonPadel en Cabeza de Framontanos.
            </p>
          </div>
        </article>
        </div>
      </div>
    </section>
  );
}
