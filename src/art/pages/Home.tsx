// The walk through the museum, room by room.
import { useEffect } from "react";
import Entrance from "../rooms/Entrance";
import Folklore from "../rooms/Folklore";
import MapRoom from "../rooms/MapRoom";
import BrandRoom from "../rooms/BrandRoom";
import Posters from "../rooms/Posters";
import { startRoomTracking } from "../lib/motion";
import { ROOMS } from "../site";

const BUILT = new Set(["entrance", "folklore", "maps", "brand", "posters"]);

export default function Home() {
  useEffect(() => startRoomTracking(), []);
  return (
    <>
      <Entrance />
      <Folklore />
      <MapRoom />
      <BrandRoom />
      <Posters />
      {ROOMS.filter((r) => !BUILT.has(r.id)).map((r) => (
        <section key={r.id} id={r.id} className="grid min-h-svh place-items-center border-t border-hair bg-hall">
          <p className="display text-5xl">{r.name}</p>
        </section>
      ))}
    </>
  );
}
