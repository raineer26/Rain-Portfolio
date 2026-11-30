// The walk through the museum, room by room.
import { useEffect } from "react";
import Entrance from "../rooms/Entrance";
import { startRoomTracking } from "../lib/motion";
import { ROOMS } from "../site";

export default function Home() {
  useEffect(() => startRoomTracking(), []);
  return (
    <>
      <Entrance />
      {ROOMS.slice(1).map((r) => (
        <section key={r.id} id={r.id} className="grid min-h-svh place-items-center border-t border-hair bg-hall">
          <p className="display text-5xl">{r.name}</p>
        </section>
      ))}
    </>
  );
}
