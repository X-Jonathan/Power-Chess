"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

import { Doc } from "@/convex/_generated/dataModel";

export default function Page() {
  const [name, setName] = useState("");
  const createGame = useMutation(api.functions.createGame);
  const games = useQuery(api.functions.listGames);

  async function handleCreate() {
    if (name.length > 25) {
      setName("Name ist zu lang");
      return;
    }
    const game = await createGame({ name: name || "Friendly Match" });
    if (game) {
      // redirect to game
      window.location.href = `/prep/${game}`;
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Lobby</h2>
      <div className="mb-4">
        <input
          className="border p-2 mr-2"
          placeholder="Game name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          className="px-3 py-2 bg-green-600 text-white rounded"
          onClick={handleCreate}
        >
          Create Game
        </button>
      </div>

      <h3 className="text-xl font-semibold mb-2">Open games</h3>
      <ul>
        {games?.map((g: Doc) => (
          <li
            key={g._id}
            className="p-2 border rounded mb-2 flex justify-between items-center"
          >
            <div>
              <div className="font-medium">{g.name}</div>
              <div className="text-sm text-gray-600">
                {g.createdById ? "Private" : "Open"}
              </div>
            </div>
            <div>
              <a
                href={`/prep/${g._id}`}
                className="px-3 py-1 bg-blue-600 text-white rounded"
              >
                Join
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
