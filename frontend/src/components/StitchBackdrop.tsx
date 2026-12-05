/**
 * Formas decorativas de fondo en tono azul pizarra (canvas-backdrop-shape)
 * compartidas por todas las vistas del diseño Google Stitch de FramonPadel.
 */
export function StitchBackdrop() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-canvas-backdrop-shape"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-20 w-[34rem] h-[22rem] -rotate-12 rounded-xl bg-canvas-backdrop-shape"
      />
    </>
  );
}
