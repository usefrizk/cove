import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function Authlayout() {
  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
