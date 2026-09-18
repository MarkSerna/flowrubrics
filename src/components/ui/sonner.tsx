import React from 'react';
import { Toaster as SonnerToaster } from 'sonner';
import 'sonner/dist/styles.css';

type ToasterProps = React.ComponentProps<typeof SonnerToaster>;

export const Toaster: React.FC<ToasterProps> = ({ ...props }) => {
  return (
    <SonnerToaster
      position="bottom-right"
      expand={true}
      richColors={true}
      closeButton={true}
      duration={4500}
      style={{ zIndex: 99999 }}
      className="toaster group font-sans"
      toastOptions={{
        classNames: {
          toast:
            'group toast group-[.toaster]:bg-white group-[.toaster]:text-slate-900 group-[.toaster]:border-slate-200 group-[.toaster]:shadow-2xl group-[.toaster]:rounded-2xl group-[.toaster]:p-4 group-[.toaster]:border font-sans transition-all',
          title: 'group-[.toast]:text-xs group-[.toast]:font-bold group-[.toast]:text-slate-900',
          description: 'group-[.toast]:text-[11px] group-[.toast]:text-slate-500 group-[.toast]:mt-0.5 leading-relaxed',
          actionButton:
            'group-[.toast]:bg-[#007b99] group-[.toast]:text-white group-[.toast]:font-bold group-[.toast]:rounded-xl group-[.toast]:text-xs group-[.toast]:px-3 group-[.toast]:py-1.5 transition-colors',
          cancelButton:
            'group-[.toast]:bg-slate-100 group-[.toast]:text-slate-600 group-[.toast]:font-semibold group-[.toast]:rounded-xl group-[.toast]:text-xs group-[.toast]:px-3 group-[.toast]:py-1.5',
          closeButton:
            'group-[.toast]:bg-white group-[.toast]:border-slate-200 group-[.toast]:text-slate-500 hover:group-[.toast]:text-slate-900 hover:group-[.toast]:bg-slate-100'
        },
      }}
      {...props}
    />
  );
};

export { toast } from 'sonner';
