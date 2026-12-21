"use client";

import React from "react";
import { Calendar, X } from "lucide-react";

export function AdminCard({
  id,
  children,
  className = "",
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={`rounded-xl border border-[#E8E8EC] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

export function AdminSectionHeader({
  title,
  description,
  icon,
  action,
  className = "",
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-wrap items-start justify-between gap-3 border-b border-[#EFEFF3] pb-4 ${className}`}
    >
      <div className="flex items-start gap-2.5">
        {icon ? <div className="mt-0.5 text-[#52525B]">{icon}</div> : null}
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[#09090B]">
            {title}
          </h2>
          {description ? (
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#71717A]">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {action ? <div className="flex flex-wrap items-center gap-2">{action}</div> : null}
    </div>
  );
}

export function AdminSwitch({
  id,
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  tone = "default",
}: {
  id?: string;
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  tone?: "default" | "danger";
}) {
  const activeBg = tone === "danger" ? "bg-[#E11D2E]" : "bg-[#09090B]";
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <span className="block text-[13px] font-medium text-[#09090B]">
          {label}
        </span>
        {description ? (
          <span className="mt-0.5 block text-[12px] text-[#71717A]">
            {description}
          </span>
        ) : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        suppressHydrationWarning
        onClick={() => onCheckedChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? activeBg : "bg-[#D4D4D8]"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

export function AdminSegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  className = "",
}: {
  tabs: ReadonlyArray<{ id: T; label: string; count?: number }>;
  value: T;
  onChange: (next: T) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={`inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-[#E8E8EC] bg-[#F4F4F6] p-1 ${className}`}
    >
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            suppressHydrationWarning
            onClick={() => onChange(tab.id)}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-[12px] font-medium transition-all ${
              active
                ? "bg-white text-[#09090B] shadow-xs"
                : "text-[#71717A] hover:text-[#09090B]"
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.count === "number" ? (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                  active
                    ? "bg-[#F4F4F6] text-[#09090B]"
                    : "bg-[#E8E8EC] text-[#52525B]"
                }`}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

function isoToLocalDatetimeInput(iso?: string): string {
  if (!iso || !iso.trim()) return "";
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return "";
  const d = new Date(parsed);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function localDatetimeInputToIso(localVal: string): string {
  if (!localVal || !localVal.trim()) return "";
  const parsed = Date.parse(localVal);
  if (!Number.isFinite(parsed)) return "";
  return new Date(parsed).toISOString();
}

function addDaysIso(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString();
}

export function AdminDateTimeField({
  label,
  value,
  onChange,
  helperText,
  id,
}: {
  label?: string;
  value?: string;
  onChange: (nextIso: string) => void;
  helperText?: string;
  id?: string;
}) {
  const localVal = isoToLocalDatetimeInput(value);

  return (
    <div className="space-y-1.5">
      {label ? (
        <label
          htmlFor={id}
          className="block text-[12px] font-medium text-[#3F3F46]"
        >
          {label}
        </label>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[210px] flex-1">
          <Calendar className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]" />
          <input
            id={id}
            type="datetime-local"
            suppressHydrationWarning
            value={localVal}
            onChange={(e) => onChange(localDatetimeInputToIso(e.target.value))}
            className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFB] pr-3 pl-9 text-[12.5px] text-[#09090B] focus:border-[#09090B] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => onChange(addDaysIso(3))}
            className="h-8 cursor-pointer rounded-md border border-[#E4E4E7] bg-white px-2.5 text-[11px] font-medium text-[#3F3F46] hover:border-[#09090B] hover:text-[#09090B]"
          >
            +3 Days
          </button>
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => onChange(addDaysIso(7))}
            className="h-8 cursor-pointer rounded-md border border-[#E4E4E7] bg-white px-2.5 text-[11px] font-medium text-[#3F3F46] hover:border-[#09090B] hover:text-[#09090B]"
          >
            +7 Days
          </button>
          {localVal ? (
            <button
              type="button"
              suppressHydrationWarning
              aria-label="Clear date"
              onClick={() => onChange("")}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2 text-[11px] font-medium text-[#71717A] hover:border-[#09090B] hover:text-[#09090B]"
            >
              <X className="h-3 w-3" />
              <span>Clear</span>
            </button>
          ) : null}
        </div>
      </div>
      {helperText ? (
        <p className="text-[11px] text-[#71717A]">{helperText}</p>
      ) : null}
    </div>
  );
}
