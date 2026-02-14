import React, { useState } from "react";
import { useNavigate } from "@tanstack/react-router";

export const SearchBar: React.FC = () => {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate({ to: "/search", search: { q: query.trim() } });
      setQuery("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div
        className={`
        relative group
        transition-all duration-300 ease-out
        ${isFocused ? "scale-[1.02]" : "scale-100"}
      `}
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Search by block, tx hash, address..."
          className={`
            w-full px-5 py-2.5 pl-12 pr-12 text-sm
            bg-white border-2 rounded-xl
            placeholder:text-slate-400 text-slate-700
            transition-all duration-300 ease-out
            focus:outline-none
            ${
              isFocused
                ? "border-indigo-500 shadow-lg shadow-indigo-100"
                : "border-slate-200 hover:border-slate-300 shadow-sm"
            }
          `}
        />

        {/* Search Icon */}
        <div
          className={`
          absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none
          transition-colors duration-300
          ${isFocused ? "text-indigo-500" : "text-slate-400"}
        `}
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* Search Button */}
        <button
          type="submit"
          disabled={!query.trim()}
          className={`
            absolute inset-y-0 right-0 mr-2 my-1.5
            px-3 rounded-lg text-xs font-medium
            transition-all duration-200
            ${
              query.trim()
                ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md"
                : "bg-slate-100 text-slate-400 cursor-not-allowed"
            }
          `}
        >
          Search
        </button>

        {/* Keyboard Shortcut Hint */}
        <div
          className={`
          absolute inset-y-0 right-0 mr-16 flex items-center pointer-events-none
          transition-opacity duration-300
          ${query || isFocused ? "opacity-0" : "opacity-100"}
        `}
        >
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-400 bg-slate-100 rounded border border-slate-200">
            <span>⌘</span>
            <span>K</span>
          </kbd>
        </div>
      </div>
    </form>
  );
};
