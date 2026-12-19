import { Link, createBrowserRouter, RouterProvider } from "react-router-dom";
import Mainlayout from "./Layouts/Mainlayout";
import Authlayout from "./Layouts/Authlayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Feed from "./pages/Feed";
import Profile from "./pages/Profile";
import Nitification from "./pages/Nitification";
import PostDetails from "./pages/PostDatails";
import AuthprotectedRoute from "./components/AuthprotectedRoute";
import { GestprotectedRoute } from "./components/Gestprotectedroute";

function NotFound() {
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-stone-200/70 bg-white p-10 text-center shadow-soft">
      <p className="font-display text-6xl font-semibold text-ember-600">404</p>
      <h1 className="mt-3 text-lg font-semibold text-stone-900">
        This page does not exist
      </h1>
      <p className="mt-1 text-sm text-stone-500">
        The link may be broken or the page was removed.
      </p>
      <Link
        to="/"
        className="mt-5 inline-block rounded-xl bg-ember-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ember-700"
      >
        Back to feed
      </Link>
    </div>
  );
}

// the app is served from /cove/ on GitHub Pages and from / locally
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

const router = createBrowserRouter([
  {
    element: (
      <GestprotectedRoute>
        <Mainlayout />
      </GestprotectedRoute>
    ),
    children: [
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
    ],
  },
  {
    path: "/",
    element: (
      <AuthprotectedRoute>
        <Authlayout />
      </AuthprotectedRoute>
    ),
    children: [
      { index: true, element: <Feed /> },
      { path: "profile", element: <Profile /> },
      { path: "profile/:id", element: <Profile /> },
      { path: "Notifications", element: <Nitification /> },
      { path: "postDetails/:id", element: <PostDetails /> },
      { path: "*", element: <NotFound /> },
    ],
  },
], { basename: basePath });

export default function App() {
  return <RouterProvider router={router} />;
}
