// src/lib/orderStatus.ts
// Estado de la OT según las evidencias que sube el camionero (o la oficina en POD):
//   0 evidencias      -> queda como está (pending)
//   1 a 3 evidencias  -> in_progress (en tránsito)
//   las 4 evidencias  -> completed, y el vehículo vuelve a "disponible" en Flota
// La usan Camioneros y POD · Documentos para que ambos apliquen la misma regla.
import { supabase } from './supabase';

export const EVIDENCE_COLUMNS = ['pod_empty_url', 'load_evidence_url', 'pod_final_url', 'delivery_evidence_url'] as const;

/** Recalcula el estado de la OT con sus evidencias. error = mensaje para mostrar si algo no se guardó. */
export async function syncOrderStatusWithEvidence(orderId: string): Promise<{ status: string | null; error: string | null }> {
  const [docResult, orderResult] = await Promise.all([
    supabase.from('documents').select(EVIDENCE_COLUMNS.join(', ')).eq('order_id', orderId).maybeSingle(),
    supabase.from('orders').select('status, fleet_id').eq('id', orderId).maybeSingle(),
  ]);
  const failure = docResult.error || orderResult.error;
  if (failure || !orderResult.data) return { status: null, error: failure?.message || 'No se encontró la OT' };

  const doc = docResult.data as Record<string, string | null> | null;
  const order = orderResult.data as { status: string; fleet_id: string | null };
  const evidences = EVIDENCE_COLUMNS.filter((column) => doc?.[column]).length;
  const next = evidences === EVIDENCE_COLUMNS.length ? 'completed'
    : evidences > 0 && order.status === 'pending' ? 'in_progress'
    : order.status;
  if (next === order.status) return { status: next, error: null };

  const { error } = await supabase.from('orders').update({ status: next }).eq('id', orderId);
  if (error) return { status: order.status, error: `No se pudo actualizar el estado de la OT: ${error.message}` };

  if (next === 'completed' && order.fleet_id) {
    const { error: fleetError } = await supabase.from('fleet').update({ status: 'available' }).eq('id', order.fleet_id);
    if (fleetError) return { status: next, error: `OT completada, pero no se pudo liberar el vehículo en Flota: ${fleetError.message}` };
  }
  return { status: next, error: null };
}
