import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'splash' | 'hud';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'hud' }) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Instalar aplicativo"
        className={
          variant === 'splash'
            ? 'flex cursor-pointer items-center gap-2 rounded-full bg-[#FFFBF2] px-5 py-2.5 text-sm font-bold text-[#7C431E] shadow-md ring-2 ring-[#E2D4BC] transition-transform hover:scale-105 active:scale-95 touch-none'
            : 'flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[#FFFBF2] px-4 text-sm font-bold text-[#7C431E] shadow-lg ring-4 ring-[#E2D4BC] transition-transform hover:scale-105 active:scale-95 touch-none'
        }
      >
        <Download className="h-4 w-4 text-[#D97706]" strokeWidth={2.5} />
        <span>Instalar App</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="relative w-full max-w-md rounded-[2rem] bg-[#FFFBF2] p-6 text-[#451A03] shadow-2xl ring-4 ring-[#E2D4BC]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Fechar"
              onClick={() => setShowGuide(false)}
              className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-amber-100 text-[#7C431E] hover:bg-amber-200"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="font-display pr-8 text-2xl font-bold text-[#7C431E]">
              Instalar O Parque do Ursinho Bento
            </h2>

            {isIOS ? (
              <div className="mt-4 space-y-3 text-base leading-relaxed text-[#5C3814]">
                <p>No iPhone ou iPad (Safari):</p>
                <p className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F59E0B] text-sm font-bold text-white">
                    1
                  </span>
                  <span>
                    Toque no botão <strong>Compartilhar</strong>{' '}
                    <Share className="inline h-4 w-4 text-[#0284C7]" /> na barra do navegador.
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F59E0B] text-sm font-bold text-white">
                    2
                  </span>
                  <span>
                    Role para baixo e toque em <strong>Adicionar à Tela de Início</strong>.
                  </span>
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-base leading-relaxed text-[#5C3814]">
                {isInIframe && (
                  <p className="rounded-2xl bg-amber-100/80 px-4 py-3 text-sm font-medium text-[#78350F]">
                    Você está visualizando dentro de uma prévia incorporada. Abra o link direto do app em uma aba própria do navegador para liberar o botão de instalação direta.
                  </p>
                )}
                <p>
                  No Chrome, Edge ou Android, toque no ícone de <strong>Instalar</strong> na barra de endereço ou abra o menu do navegador e escolha <strong>Instalar aplicativo</strong> / <strong>Adicionar à tela inicial</strong>.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full cursor-pointer rounded-full bg-[#16A34A] py-3 text-base font-bold text-white shadow-md transition-transform hover:scale-[1.02] active:scale-95"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};
