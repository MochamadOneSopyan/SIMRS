import { createContext, useContext } from 'react';

export const ToastContext = createContext(() => {});

/** toast('Pesan') atau toast('Pesan', 'error') */
export const useToast = () => useContext(ToastContext);
