// src/components/ui/ConfirmDialog.tsx
// Reemplazo de window.confirm(): algunos navegadores embebidos lo bloquean (responde "Cancelar"
// sin mostrar nada) y la acción nunca se ejecuta. Uso:
//   const [confirm, confirmDialog] = useConfirm();
//   if (!(await confirm({ title: 'Eliminar cliente', message: '¿Seguro…?' }))) return;
//   ...y renderizar {confirmDialog} en el componente.
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Modal } from './Modal';

export interface ConfirmOptions {
  title: string;
  message: ReactNode;
  confirmText?: string; // por defecto "Eliminar"
  danger?: boolean; // botón rojo (por defecto true)
}

export function useConfirm(): [(options: ConfirmOptions) => Promise<boolean>, ReactNode] {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback((next: ConfirmOptions) => new Promise<boolean>((resolve) => {
    resolver.current?.(false);
    resolver.current = resolve;
    setOptions(next);
  }), []);

  const close = (value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    setOptions(null);
  };

  const danger = options?.danger ?? true;
  const dialog = (
    <Modal isOpen={!!options} onClose={() => close(false)} title={options?.title || ''} size="sm">
      <div className="text-sm text-gray-700">{options?.message}</div>
      <div className="mt-6 flex justify-end gap-2">
        <button onClick={() => close(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50">Cancelar</button>
        <button
          onClick={() => close(true)}
          className={`rounded-lg px-4 py-2 text-sm text-white ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          {options?.confirmText || 'Eliminar'}
        </button>
      </div>
    </Modal>
  );

  return [confirm, dialog];
}
