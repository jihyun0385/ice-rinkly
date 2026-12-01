"use client";

import React, { useState } from "react";

interface TeamAvatarProps {
  name: string;
  logoUrl?: string | null;
  color?: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES = {
  sm: "h-7 w-7 rounded-lg text-xs",
  md: "h-10 w-10 rounded-xl text-sm",
  lg: "h-12 w-12 rounded-2xl text-base",
};

export function TeamAvatar({
  name,
  logoUrl,
  color = "#2563EB",
  size = "md",
}: TeamAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(logoUrl && failedSrc !== logoUrl);
  const initial = name.trim().slice(0, 1).toUpperCase() || "T";

  if (showImage && logoUrl) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden border border-slate-200/80 bg-white shadow-2xs dark:border-slate-700 ${SIZE_CLASSES[size]}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={`${name} 로고`}
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(logoUrl)}
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center font-extrabold text-white shadow-2xs ${SIZE_CLASSES[size]}`}
      style={{ backgroundColor: color }}
      aria-label={`${name} 아바타`}
    >
      {initial}
    </div>
  );
}
