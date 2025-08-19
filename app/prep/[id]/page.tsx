// app/prep/[id]/page.tsx
"use client";

import { IconType } from "@/components/icons";
import { useState } from "react";
import { useRouter } from "next/navigation";
import AbilityCard from "@/components/AbilityCard";
import React from "react";
import { abilities as allAbilities } from "@/lib/abilities";

const abilities = Object.values(allAbilities);

export default function PrepPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const gameId = React.use(params).id;
  const [selectedAbilities, setSelectedAbilities] = useState<string[]>([]);

  const handleAbilitySelect = (abilityId: string) => {
    setSelectedAbilities((prev) => {
      if (prev.includes(abilityId)) {
        // Fähigkeit abwählen
        return prev.filter((id) => id !== abilityId);
      } else if (prev.length < 2) {
        // Neue Fähigkeit auswählen (max 2)
        return [...prev, abilityId];
      } else if (prev.length >= 2) {
        return [prev[1], abilityId];
      }
      return prev;
    });
  };

  const handleStartGame = () => {
    if (selectedAbilities.length === 0) {
      alert("Bitte wähle mindestens eine Fähigkeit aus!");
      return;
    }

    // Erstelle Query-Parameter für die ausgewählten Fähigkeiten
    const queryParams = new URLSearchParams();
    selectedAbilities.forEach((abilityId, index) => {
      queryParams.append(`ability${index + 1}`, abilityId);
    });

    // Weiterleitung zur Spiel-Seite
    router.push(`/game/${gameId}?${queryParams.toString()}`);
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Fähigkeiten auswählen</h1>
          <p className="text-gray-300">
            Wähle bis zu 2 Fähigkeiten für dein Spiel
            {selectedAbilities.length > 0 &&
              ` (${selectedAbilities.length}/2 ausgewählt)`}
          </p>
        </div>

        {/* Fähigkeiten-Karten */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center mb-8">
          {abilities.map((ability) => (
            <AbilityCard
              key={ability.id}
              title={ability.name}
              description={ability.description}
              cooldown={ability.cooldown}
              duration={ability.duration || 0}
              iconType={ability.icon as IconType}
              isSelected={selectedAbilities.includes(ability.id)}
              onSelect={() => handleAbilitySelect(ability.id)}
            />
          ))}
        </div>

        {/* Auswahl-Info und Buttons */}
        <div className="fixed bottom-0 left-0 right-0 bg-gray-800 bg-opacity-90 backdrop-blur-sm p-4 border-t border-gray-700">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              {/* Ausgewählte Fähigkeiten Anzeige */}
              <div className="flex flex-wrap gap-2">
                {selectedAbilities.length === 0 ? (
                  <span className="text-gray-400">
                    Noch keine Fähigkeiten ausgewählt
                  </span>
                ) : (
                  selectedAbilities.map((abilityId) => {
                    const ability = abilities.find((a) => a.id === abilityId);
                    return ability ? (
                      <span
                        key={abilityId}
                        className="bg-blue-600 px-3 py-1 rounded-full text-sm flex items-center gap-1"
                      >
                        <span>{ability.name}</span>
                      </span>
                    ) : null;
                  })
                )}
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleBack}
                  className="px-6 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg transition-colors"
                >
                  Zurück
                </button>
                <button
                  onClick={handleStartGame}
                  disabled={selectedAbilities.length === 0}
                  className={`px-6 py-2 rounded-lg transition-colors ${
                    selectedAbilities.length === 0
                      ? "bg-gray-600 cursor-not-allowed"
                      : "bg-green-600 hover:bg-green-500"
                  }`}
                >
                  Spiel starten
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
