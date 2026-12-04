import { Buddy } from "@/components/landing/buddy";
import { Shell } from "@/components/landing/shell";

type K = "creative" | "budget" | "show" | "comms" | "boss";

export function AuthFrame({ title, sub, buddy = "creative", children }: { title: string; sub: string; buddy?: K; children: React.ReactNode }) {
  return (
    <Shell>
      <div className="px-5 py-12 md:py-20 flex justify-center">
        <div className="w-full max-w-md">
          <div className="flex justify-center -mb-8 relative z-10"><Buddy kind={buddy} state="done" size={112} /></div>
          <div className="mx-card p-7 md:p-9 pt-12 md:pt-12">
            <h1 className="text-3xl md:text-[34px] font-semibold tracking-[-0.04em] leading-tight text-center">{title}</h1>
            <p className="mx-dim text-center mt-2 mb-7">{sub}</p>
            {children}
          </div>
        </div>
      </div>
    </Shell>
  );
}

export function Field({ id, label, ...p }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="block text-[13px] font-medium mb-1.5">{label}</label>
      <input id={id} {...p} className="mx-input" />
    </div>
  );
}
