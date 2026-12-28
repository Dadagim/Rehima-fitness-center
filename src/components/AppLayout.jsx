import { useState } from "react";
import { Outlet } from "react-router-dom";
import NavBar from "./layout/NavBar.jsx";
import SideBar from "./layout/SideBar.jsx";

function AppLayout() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <div className="grid min-h-screen grid-cols-1 bg-slate-50 dark:bg-slate-950 md:grid-cols-[15rem_minmax(0,1fr)]">
            <aside className="sticky top-0 hidden h-screen min-w-0 self-start overflow-y-auto md:block">
                <SideBar />
            </aside>
            <div className="flex min-w-0 flex-col">
                <NavBar onMenuClick={() => setMenuOpen(true)} />
                <main className="mx-auto w-full min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
            {menuOpen && (
                <div className="fixed inset-0 z-50 flex bg-slate-950/50 md:hidden">
                    <button
                        type="button"
                        className="absolute inset-0 w-full bg-transparent"
                        aria-label="Close navigation menu"
                        onClick={() => setMenuOpen(false)}
                    />
                    <aside className="relative z-10 h-full w-[min(85vw,18rem)] overflow-y-auto bg-white shadow-xl dark:bg-slate-900">
                        <SideBar onNavigate={() => setMenuOpen(false)} />
                    </aside>
                </div>
            )}
        </div>
    );
}

export default AppLayout;
