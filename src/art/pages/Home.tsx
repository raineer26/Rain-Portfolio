// The walk through the museum, room by room.
import { useEffect } from "react";
import Entrance from "../rooms/Entrance";
import Folklore from "../rooms/Folklore";
import { startRoomTracking } from "../lib/motion";
import { ROOMS } from "../site";

const BUILT = new Set(["entrance", "folklore"]);

export default function Home() {
  useEffect(() => startRoomTracking(), []);
  return (
    <>
      <Entrance />
      <Folklore />
      {ROOMS.filter((r) => !BUILT.has(r.id)).map((r) => (
        <section key={r.id} id={r.id} className="grid min-h-svh place-items-center border-t border-hair bg-hall">
          <p className="display text-5xl">{r.name}</p>
        </section>
      ))}
    </>
  );
}
