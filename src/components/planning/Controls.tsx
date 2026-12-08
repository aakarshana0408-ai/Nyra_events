"use client";
import { useId, type ReactNode } from "react";

export function SelectField({ label, value, onChange, options, hint }: { label: string; value: string; onChange: (value: string) => void; options: { id: string; label: string }[]; hint?: string }) {
  const id = useId();
  return <div className="field"><label htmlFor={id}>{label}</label><select id={id} value={value} onChange={event => onChange(event.target.value)}>{options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}</select>{hint && <p className="field-hint">{hint}</p>}</div>;
}
export function InputField({ label, value, onChange, type = "text", min = 0, max = 100000, hint }: { label: string; value: string | number; onChange: (value: string) => void; type?: string; min?: number; max?: number; hint?: string }) {
  const id = useId();
  return <div className="field"><label htmlFor={id}>{label}</label><input id={id} type={type} value={value} min={min} max={max} maxLength={200} onChange={event => onChange(event.target.value)} />{hint && <p className="field-hint">{hint}</p>}</div>;
}
export function CheckChoice({ checked, onChange, children, disabled = false }: { checked: boolean; onChange: () => void; children: ReactNode; disabled?: boolean }) {
  return <label className="plan-check"><input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} /><span>{children}</span></label>;
}
