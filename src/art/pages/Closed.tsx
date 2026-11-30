// 404: a room that doesn't exist.
import { Link } from "react-router-dom";
import { Mascot } from "../components/Art";

export default function Closed() {
  return (
    <section className="grid min-h-svh place-items-center bg-hall px-6 pt-20 text-center">
      <div>
        <Mascot pose="laptop" className="mx-auto w-36" />
        <p className="kicker mt-6">Error 404</p>
        <h1 className="display mt-3 text-[clamp(2.8rem,8vw,5.5rem)]">
          This room is <span className="serif-i text-lilac-hi">closed.</span>
        </h1>
        <p className="hand mt-4 text-2xl">(or it never existed. sorry!)</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn btn-lilac">
            Back to the entrance
          </Link>
          <Link to="/collection" className="btn btn-line">
            The whole collection
          </Link>
        </div>
      </div>
    </section>
  );
}
