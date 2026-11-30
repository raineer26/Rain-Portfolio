// The walk through the museum, room by room.
import { useEffect } from "react";
import Entrance from "../rooms/Entrance";
import Folklore from "../rooms/Folklore";
import MapRoom from "../rooms/MapRoom";
import BrandRoom from "../rooms/BrandRoom";
import Posters from "../rooms/Posters";
import Screening from "../rooms/Screening";
import Digital from "../rooms/Digital";
import Sculpture from "../rooms/Sculpture";
import Sketches from "../rooms/Sketches";
import Artist from "../rooms/Artist";
import Guestbook from "../rooms/Guestbook";
import { startRoomTracking } from "../lib/motion";

export default function Home() {
  useEffect(() => startRoomTracking(), []);
  return (
    <>
      <Entrance />
      <Folklore />
      <MapRoom />
      <BrandRoom />
      <Posters />
      <Screening />
      <Digital />
      <Sculpture />
      <Sketches />
      <Artist />
      <Guestbook />
    </>
  );
}
