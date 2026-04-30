import { X } from 'lucide-react';
import type { ReactNode } from 'react';

interface ModalProps {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}

export default function Modal({ title, open, onClose, children, wide }: ModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/62 backdrop-blur-sm">
      <div className={`tech-panel max-h-[86vh] overflow-hidden rounded-lg ${wide ? 'w-[920px]' : 'w-[560px]'}`}>
        <div className="flex items-center justify-between border-b border-cyan-400/20 px-4 py-3">
          <h3 className="text-base font-semibold text-cyan-100">{title}</h3>
          <button className="rounded border border-cyan-400/30 p-1 text-cyan-200 hover:bg-cyan-400/10" onClick={onClose} aria-label="关闭">
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[76vh] overflow-auto p-4">{children}</div>
      </div>
    </div>
  );
}
