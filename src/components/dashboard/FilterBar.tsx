"use client";

import { FilterOptions, FilterParams } from "@/types";

interface FilterBarProps {
  options: FilterOptions;
  filters: FilterParams;
  onChange: (filters: FilterParams) => void;
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="flex flex-col gap-1 min-w-[140px]">
      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="text-sm bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer hover:border-gray-300 transition-colors"
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

export function FilterBar({ options, filters, onChange }: FilterBarProps) {
  const update = (key: keyof FilterParams, value: string) => {
    const updated = { ...filters, [key]: value || undefined };
    if (!value) delete updated[key];
    if (key === "xa") {
      delete updated.ap;
      delete updated.to;
    }
    if (key === "ap") {
      delete updated.to;
    }
    onChange(updated);
  };

  const hasFilters = Object.keys(filters).length > 0;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <svg
          className="w-4 h-4 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M3 4h18M7 8h10M10 12h4"
          />
        </svg>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-widest">
          Bộ lọc
        </span>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3 items-end">
        {options.xas.length > 0 && (
          <FilterSelect
            label="Xã"
            value={filters.xa || ""}
            options={options.xas}
            onChange={(v) => update("xa", v)}
            placeholder="Tất cả xã"
          />
        )}
        {options.aps.length > 0 && (
          <FilterSelect
            label="Ấp"
            value={filters.ap || ""}
            options={options.aps}
            onChange={(v) => update("ap", v)}
            placeholder="Tất cả ấp"
          />
        )}
        {options.tos.length > 0 && (
          <FilterSelect
            label="Tổ"
            value={filters.to || ""}
            options={options.tos}
            onChange={(v) => update("to", v)}
            placeholder="Tất cả tổ"
          />
        )}
        {options.surveyors.length > 0 && (
          <FilterSelect
            label="Người khảo sát"
            value={filters.surveyor || ""}
            options={options.surveyors}
            onChange={(v) => update("surveyor", v)}
            placeholder="Tất cả"
          />
        )}

        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">
            Từ ngày
          </label>
          <input
            type="date"
            value={filters.date_from || ""}
            onChange={(e) => update("date_from", e.target.value)}
            className="text-sm bg-gray-50 border border-gray-200 rounded-lg px-3 py-[7px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">
            Đến ngày
          </label>
          <input
            type="date"
            value={filters.date_to || ""}
            onChange={(e) => update("date_to", e.target.value)}
            className="text-sm bg-gray-50 border border-gray-200 rounded-lg px-3 py-[7px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {hasFilters && (
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] text-transparent select-none">
              _
            </label>
            <button
              onClick={() => onChange({})}
              className="text-sm text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-[7px] rounded-lg border border-gray-200 hover:border-red-200 transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>✕</span> Xóa bộ lọc
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
