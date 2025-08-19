// components/AbilityCard.tsx
import { useState } from "react";
import { ICONS, IconType } from "./icons";

interface AbilityCardProps {
  title: string;
  description: string;
  cooldown: number;
  duration: number;
  onSelect: () => void;
  isSelected?: boolean;
  iconType: IconType; // Welches Icon verwendet werden soll
  iconColor?: string;
}

export default function AbilityCard({
  title,
  description,
  cooldown,
  duration,
  onSelect,
  isSelected = false,
  iconType,
  iconColor = "text-blue-400",
}: AbilityCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  // Dynamisches Icon auswählen
  const IconComponent = ICONS[iconType];

  const handlePress = () => {
    setIsPressed(true);
    setTimeout(() => setIsPressed(false), 1000);
  };

  return (
    <div
      className={`relative w-48 h-64 rounded-xl border-2 transition-all duration-300 cursor-pointer overflow-hidden
        ${
          isSelected
            ? "border-blue-500 bg-blue-50 scale-105"
            : "border-gray-200 bg-white hover:border-blue-300 hover:shadow-lg"
        }`}
      onClick={onSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseDown={handlePress}
      onTouchStart={handlePress}
    >
      {/* Dynamisches Icon */}
      <div className="flex justify-center pt-6">
        <IconComponent className={`w-16 h-16 ${iconColor}`} />
      </div>

      {/* Rest der Komponente bleibt gleich... */}
      <div className="px-4 pt-4">
        <h3 className="text-xl font-bold text-center text-gray-800">{title}</h3>
      </div>

      <div className="px-4 pt-2">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Dauer: {duration}</span>
          <span>Aufladen: {cooldown}</span>
        </div>
      </div>

      <div className="px-4 pt-2">
        <div className="mb-2">
          <div className="text-xs text-gray-500">Dauer</div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full"
              style={{ width: `${(duration / 6) * 100}%` }}
            ></div>
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500">Aufladung</div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full"
              style={{ width: `${(cooldown / 10) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      {(isHovered || isPressed) && (
        <div className="absolute bottom-2 right-2">
          <div className="bg-black bg-opacity-90 text-white text-xs rounded-md py-1 px-2 max-w-[120px]">
            {description}
          </div>
        </div>
      )}

      {isSelected && (
        <div className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
          <svg
            className="w-4 h-4 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M5 13l4 4L19 7"
            ></path>
          </svg>
        </div>
      )}
    </div>
  );
}
