import {
  Bell,
  ChartBarBig,
  History,
  LogOutIcon,
  Package,
  ScanLine,
  Users,
  UserRound,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useContext } from "react";
import Card from "../UI/Card.jsx";
import Button from "../UI/Button.jsx";
import logo from "../../assets/logo.png";
import { AuthContext } from "../../AuthContext.jsx";


function SideBar({ onNavigate }) {
  const { user, logout } = useContext(AuthContext);
  const isStaff = user?.is_staff || user?.is_superuser;
  const links = isStaff
    ? [
        { to: "/dashboard", label: "Analytics", icon: ChartBarBig },
        { to: "/staff/members", label: "Members", icon: Users },
        { to: "/staff/packages", label: "Packages", icon: Package },
        { to: "/staff/check-in", label: "Check in", icon: ScanLine },
        { to: "/staff/notifications", label: "Notifications", icon: Bell },
      ]
    : [
        { to: "/member", label: "My profile", icon: UserRound },
        { to: "/membership-history", label: "Membership history", icon: History },
      ];

  return (
    <div className="flex min-h-full flex-col gap-8 border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
        <img src={logo} width={72} alt="Rehima Fitness Center logo" />
        <h2 className="mt-3 text-slate-900 dark:text-slate-100">Rehima Fitness Center</h2>
        <p className="mt-1">Your workspace is here</p>
      </div>
      <div>
        <h3 className="px-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Workspace</h3>
        <ul className="mt-3 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                onClick={onNavigate}
                className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-orange-50 text-orange-700 dark:bg-slate-800 dark:text-orange-300"
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                <Icon size={18} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
      <Card className="mt-auto border-orange-200 bg-orange-50 dark:border-slate-700 dark:bg-slate-800">
        <h3 className="text-slate-900 dark:text-slate-100">Need a hand?</h3>
        <p className="mt-1">Contact support if you need help with your workspace.</p>
      </Card>
      <div className="flex items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-semibold text-orange-700 dark:bg-orange-950 dark:text-orange-300">
            {user?.username[0].toUpperCase()}
          </div>
          <p className="font-medium text-slate-700 dark:text-slate-200">{user?.username}</p>
          <Button
            type="button"
            variant="icon"
            className="ml-auto"
            onClick={() => {
              onNavigate?.();
              logout();
            }}
            aria-label="Log out"
          >
            <LogOutIcon size={18} />
          </Button>
        </div>
    </div>
  )
}

export default SideBar
