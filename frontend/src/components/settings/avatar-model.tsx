'use client';

import { useEffect } from 'react';

const avatarOptions = [
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDoHlJHprQNDzk_2NM0tkEGJ9T0Sa0xVkrz_u-iMSfjeWVa-YYAELowBNn0OaHz1jirKRaFWmYlcwqYG1LuCVsZz7WJDhRrZptzyXrAeAWubGwLvPPETBsy-qEaYWWjYKdypgDz509kxDfGdAgOQOKyIgQMaRCb-IRKEjSiN4WHKt5F5UWfNA_TLCjdQLKf2Gb9bkQ2LwL7CP39GfTIp30P5sq9NRhm9RDdnzcskIFStbMdVnsIAZdzxKwquMx-TZ0s-kDO9aqeNjn4',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuATYs-EgILU4ZfhNPgHKSetYtZKaJimypupjGjPEipEPmyO85Arn2MQAllkcTh-DvdwWsM88CN_xQY1277irTupKfh6p8WaipsGYWWRafc7HSOvRMT4UtLxmyh_vPieHTWNtaWqnYWd0xwwK--1v1QylHWwFM9XPFyr9ArLM9ObNoNAk99KSe9tnKWPdDKgqIUZKnk_JpcrUn5wA0Y40Yo3HTKXn4gE681HC3hUHAIq17G3xsJa3OCp8VcsTCcRPfKR9omYWHKLpM5i',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuANvTLA4cygLRNNCeO1XqdOYvdjDkMj5sc8TXVQyBRE2cPVUIFWOAYKReN2GYi5u8s-2NRD0HE9HB_t4H8pDdlujA5hVZpeRm_2kddwnuFoCQPBt5s7tEvYHhkF2p65JXFNaFBILIZD-SoF2XC3Svx9Q1ZtBpASB0jFDqudZrNtbjJFbtfpJRqZXEdPDTQlcpMdIRPGWNfCR4RJwOc7qJhcBDt66qcRt3epxdp54QYiXU5QCr3qME4ta8cbV8wVR9KG5tz-GiHcy1K7',
];

export default function AvatarModal({ isOpen, onClose, onSelectAvatar }: { isOpen: boolean; onClose: () => void; onSelectAvatar: (url: string) => void }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-8">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-lg" onClick={onClose} />
      <div className="glass-panel w-full max-w-2xl p-8 relative">
        <div className="flex justify-between items-center mb-8">
          <h3 className="font-headline-lg text-2xl text-primary tracking-widest uppercase">SELECT SLAYER PORTRAIT</h3>
          <button className="material-symbols-outlined text-on-surface-variant hover:text-white" onClick={onClose}>close</button>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-4 gap-4 max-h-[60vh] overflow-y-auto pr-4 custom-scrollbar">
          {avatarOptions.map((url, idx) => (
            <button
              key={idx}
              className="avatar-option border border-outline-variant/30 overflow-hidden hover:scale-105 transition-all"
              onClick={() => {
                onSelectAvatar(url);
                onClose();
              }}
            >
              <img className="w-full h-full object-cover" src={url} alt={`Avatar ${idx + 1}`} />
            </button>
          ))}
        </div>
        <div className="mt-8 flex justify-end">
          <button className="px-8 py-3 bg-primary text-on-primary font-label-sm uppercase tracking-widest primary-glow active:scale-95 transition-all" onClick={onClose}>
            Confirm Selection
          </button>
        </div>
      </div>
    </div>
  );
}