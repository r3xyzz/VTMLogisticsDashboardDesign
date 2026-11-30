// src/components/TrackingModule.tsx
// Monitoreo GPS de los camiones: queda a la espera de las credenciales del proveedor de GPS.
// Antes mostraba OT de ejemplo fijas; se quitaron para no confundir con datos reales.
// Los viajes reales de hoy (OT, Camioneros y Coordinación) ya se ven en el Dashboard.
export default function TrackingModule() {
  return (
    <div className="p-4 sm:p-6 max-w-screen-xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">Monitoreo de Viajes</h1>
        <p className="text-sm text-slate-500 mt-0.5">Seguimiento GPS de las cargas en tránsito</p>
      </div>

      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-2xl">📡</div>
        <h2 className="text-sm font-bold text-slate-800">Pendiente de integración GPS</h2>
        <p className="mx-auto mt-2 max-w-md text-xs text-slate-500">
          Este módulo se activa cuando el proveedor de GPS entregue las credenciales para conectar los camiones.
          Mientras tanto, los viajes de hoy y su avance (documentos del camionero y estado de la OT) se ven en el
          Dashboard, en "Sensor de Horarios · Choferes".
        </p>
      </div>
    </div>
  )
}
