import { ReactNode, useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import Button from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
};

export default function Modal({ isOpen, onClose, title, children, actions, size = 'md' }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const label = useId();
  useEffect(() => {
    const el = dialog.current;
    if (!isOpen || !el) return;
    el.showModal();
    return () => el.close();
  }, [isOpen]);
  if (!isOpen) return null;
  return (
    <dialog
      ref={dialog}
      aria-labelledby={label}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
      className={`m-auto w-[calc(100%-1.5rem)] ${sizeMap[size]} rounded-2xl bg-bg-secondary text-text-primary backdrop:bg-black/70`}
    >
      {/* Modal */}
      <div
        className={`relative ${sizeMap[size]} w-full bg-bg-secondary rounded-2xl border border-white/10 shadow-2xl shadow-black/50 animate-slide-up`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <h3 id={label} className="text-lg font-bold text-text-primary">
            {title}
          </h3>
          <button
            aria-label="关闭对话框"
            onClick={onClose}
            className="p-1 rounded-lg text-text-secondary hover:text-text-primary hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">{children}</div>

        {/* Footer */}
        {actions && (
          <div className="flex flex-wrap items-center justify-end gap-3 px-4 py-4 border-t border-white/5">
            {actions}
          </div>
        )}
      </div>
    </dialog>
  );
}

// 确认弹窗快捷组件
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = '确认',
  cancelText = '取消',
  variant = 'primary',
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'primary' | 'danger';
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      actions={
        <>
          <Button variant="ghost" onClick={onClose}>
            {cancelText}
          </Button>
          <Button variant={variant} onClick={onConfirm}>
            {confirmText}
          </Button>
        </>
      }
    >
      <p className="text-text-secondary text-sm leading-relaxed">{message}</p>
    </Modal>
  );
}
