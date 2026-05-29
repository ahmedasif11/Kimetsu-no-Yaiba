'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface SidebarStateCtx {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
}

const SidebarCtx = createContext<SidebarStateCtx>({
  isOpen: false,
  toggle: () => {},
  close: () => {},
});

export function SidebarStateProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <SidebarCtx.Provider
      value={{
        isOpen,
        toggle: () => setIsOpen((p) => !p),
        close: () => setIsOpen(false),
      }}
    >
      {children}
    </SidebarCtx.Provider>
  );
}

export const useSidebarState = () => useContext(SidebarCtx);
