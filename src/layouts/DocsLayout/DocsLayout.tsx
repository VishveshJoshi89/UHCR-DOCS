import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Header } from "../../components/Header";
import { Sidebar } from "../../components/Sidebar";
import { SiteFooter } from "../../components/SiteFooter";
import { navigation } from "../../utils/navigation";
import "./DocsLayout.css";

export function DocsLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="docs-layout">
      <Header onMenuClick={() => setSidebarOpen((current) => !current)} />
      <Sidebar navigation={navigation} isOpen={sidebarOpen} onClose={closeSidebar} />
      <div className="docs-main-column">
        <main className="docs-main" id="main-content">
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
