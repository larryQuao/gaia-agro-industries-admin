"use client";

import { useState, useRef } from "react";
import { apiFetch } from "@/lib/api";

interface ImageInputProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export default function ImageInput({ label, value, onChange }: ImageInputProps) {
  const [mode, setMode] = useState<"url" | "upload">(value.startsWith("http") ? "url" : "url");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const token = localStorage.getItem("gaia-admin-token");
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/upload`,
        {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        }
      );

      if (!res.ok) throw new Error("Upload failed");
      const { url } = await res.json();
      onChange(url);
    } catch {
      alert("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const inputClass =
    "w-full px-3.5 py-2.5 border border-cream-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-olive-300 focus:border-transparent bg-cream-50 text-bark-600 placeholder:text-bark-300 text-sm";

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-sm font-medium text-bark-500">{label}</label>
        <div className="flex gap-1 bg-cream-100 rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => setMode("url")}
            className={`px-3 py-1.5 text-xs rounded-md cursor-pointer transition-colors ${
              mode === "url" ? "bg-white text-bark-600 shadow-sm" : "text-bark-400"
            }`}
          >
            URL
          </button>
          <button
            type="button"
            onClick={() => setMode("upload")}
            className={`px-3 py-1.5 text-xs rounded-md cursor-pointer transition-colors ${
              mode === "upload" ? "bg-white text-bark-600 shadow-sm" : "text-bark-400"
            }`}
          >
            Upload
          </button>
        </div>
      </div>

      {mode === "url" ? (
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://example.com/image.jpg"
          className={inputClass}
        />
      ) : (
        <div
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-cream-300 rounded-xl p-4 text-center cursor-pointer hover:border-olive-300 transition-colors"
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file);
            }}
          />
          {uploading ? (
            <div className="flex items-center justify-center gap-2 text-bark-400 text-sm">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-olive-400" />
              Uploading...
            </div>
          ) : (
            <div className="text-bark-400 text-sm">
              <svg className="w-6 h-6 mx-auto mb-1 text-cream-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
              Click to upload (max 5MB)
            </div>
          )}
        </div>
      )}

      {value && (
        <div className="mt-2 flex items-center gap-2">
          <img src={value} alt="Preview" className="w-10 h-10 rounded-lg object-cover border border-cream-200" />
          <span className="text-xs text-bark-300 truncate flex-1">{value}</span>
        </div>
      )}
    </div>
  );
}
