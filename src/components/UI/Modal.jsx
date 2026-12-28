import { useEffect, useRef } from "react";
import { X } from "lucide-react";

function Modal({ open, onClose, title, children, className = "" }) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return undefined;

        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();

        return undefined;
    }, [open]);

    function handleCancel(event) {
        event.preventDefault();
        onClose();
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="modal-title"
            onCancel={handleCancel}
            onClick={(event) => {
                if (event.target === dialogRef.current) onClose();
            }}
            className={`m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${className}`}
        >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
                <h2 id="modal-title" className="text-lg text-slate-900 dark:text-slate-100">{title}</h2>
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:hover:bg-slate-800 dark:hover:text-white"
                    aria-label="Close dialog"
                >
                    <X size={18} />
                </button>
            </div>
            <div className="p-5">
                {children}
            </div>
        </dialog>
    );
}

export default Modal;
