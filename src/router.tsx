import { createHashRouter, RouterProvider } from "react-router-dom"; // 1. Changed import
import { Home } from "./pages/Home";
import { DocPage } from "./pages/DocPage";
import { NotFound } from "./pages/NotFound";
import { PluginBuilder } from "./pages/PluginBuilder";
import { AdminDocs } from "./pages/AdminDocs";
import { DocsLayout } from "./layouts/DocsLayout";
import { Header } from "./components/Header";

function RootLayout() {
  return (
    <>
      {" "}
      <Header /> <DocsLayout />
    </>
  );
}

function HomeLayout() {
  return (
    <>
      {" "}
      <Header /> <Home />
    </>
  );
}

function PluginBuilderLayout() {
  return (
    <>
      {" "}
      <Header /> <PluginBuilder />
    </>
  );
}

function AdminDocsLayout() {
  return (
    <>
      {" "}
      <Header /> <AdminDocs />
    </>
  );
}

// 2. Changed from createBrowserRouter to createHashRouter
const router = createHashRouter(
  [
    {
      path: "/",
      element: <HomeLayout />,
    },
    {
      path: "/plugin-builder",
      element: <PluginBuilderLayout />,
    },
    // IDE route on hold (deprecated with UHCR-5; redesigned for UHCR 6)
    {
      path: "/admin",
      element: <AdminDocsLayout />,
    },
    {
      path: "/docs",
      element: <RootLayout />,
      children: [
        { index: true, element: <DocPage /> },
        { path: "*", element: <DocPage /> },
      ],
    },
    {
      path: "*",
      element: (
        <>
          {" "}
          <Header /> <NotFound />
        </>
      ),
    },
  ],
  // 3. Optional: Removed basename as HashRouters typically don't need it on static hosts like GitHub Pages
);

export function Router() {
  return <RouterProvider router={router} />;
}
