import { useState } from "react";
import {
  FiCode,
  FiCpu,
  FiDatabase,
  FiGitBranch,
  FiLayers,
  FiTerminal,
} from "react-icons/fi";

const AVATAR_THEMES = [
  {
    bg: "bg-[#581718]",
    text: "text-[#f8f3ea]",
    border: "border-[#3f1011]",
    Icon: FiTerminal,
  },
  {
    bg: "bg-[#1f3a3d]",
    text: "text-[#f4efe6]",
    border: "border-[#16292b]",
    Icon: FiCpu,
  },
  {
    bg: "bg-[#3b2f4a]",
    text: "text-[#f8f3ea]",
    border: "border-[#2a2135]",
    Icon: FiCode,
  },
  {
    bg: "bg-[#6b4423]",
    text: "text-[#fbf7f0]",
    border: "border-[#4d3018]",
    Icon: FiLayers,
  },
  {
    bg: "bg-[#264653]",
    text: "text-[#f8f3ea]",
    border: "border-[#1b323b]",
    Icon: FiDatabase,
  },
  {
    bg: "bg-[#4a2545]",
    text: "text-[#f8f3ea]",
    border: "border-[#341930]",
    Icon: FiGitBranch,
  },
];

const DEFAULT_PLACEHOLDER_PATTERNS = [
  "user-profile.png",
  "default-avatar",
  "placeholder",
];

function isCustomPhoto(url) {
  if (!url || typeof url !== "string") return false;
  const lower = url.toLowerCase();
  return !DEFAULT_PLACEHOLDER_PATTERNS.some((pattern) =>
    lower.includes(pattern)
  );
}

function getThemeIndex(seed = "") {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash % AVATAR_THEMES.length;
}

export default function DeveloperAvatar({
  photoUrl,
  name = "Developer",
  seed = "",
  size = "lg",
}) {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    sm: { box: "w-11 h-11", icon: 18, badge: "text-[9px]" },
    md: { box: "w-16 h-16", icon: 24, badge: "text-[10px]" },
    lg: { box: "w-24 h-24", icon: 32, badge: "text-[11px]" },
  }[size] || { box: "w-24 h-24", icon: 32, badge: "text-[11px]" };

  const showRealImage = isCustomPhoto(photoUrl) && !imgError;

  if (showRealImage) {
    return (
      <img
        src={photoUrl}
        alt={name}
        onError={() => setImgError(true)}
        className={`${sizeClasses.box} rounded-full object-cover border-2 border-[#d8ccb8] ring-4 ring-[#f4ede1] shrink-0`}
      />
    );
  }

  const theme = AVATAR_THEMES[getThemeIndex(seed || name)];
  const { Icon } = theme;
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div
      className={`${sizeClasses.box} ${theme.bg} ${theme.text} border-2 ${theme.border} ring-4 ring-[#f4ede1] rounded-full shrink-0 flex flex-col items-center justify-center select-none shadow-sm`}
      aria-label={name}
    >
      <Icon size={sizeClasses.icon} strokeWidth={1.8} />
      {initials && size !== "sm" && (
        <span
          className={`mt-0.5 font-mono font-semibold tracking-wider opacity-90 ${sizeClasses.badge}`}
        >
          {initials}
        </span>
      )}
    </div>
  );
}