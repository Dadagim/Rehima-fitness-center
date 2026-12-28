import { useQuery } from "@tanstack/react-query";
import {
    Activity,
    CalendarCheck,
    CreditCard,
    UsersRound,
} from "lucide-react";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import Card from "../../components/UI/Card.jsx";
import { getStaffAnalytics } from "../../api/membershipApi.js";
import { useTheme } from "../../useTheme.js";

function Dashboard() {
    const analyticsQuery = useQuery({
        queryKey: ["staff-analytics"],
        queryFn: getStaffAnalytics,
    });
    const { theme } = useTheme();
    const isDark = theme === "dark";
    const tickColor = isDark ? "#94a3b8" : "#64748b";
    const gridColor = isDark ? "#334155" : "#e2e8f0";
    const tooltipStyle = {
        backgroundColor: isDark ? "#0f172a" : "#ffffff",
        border: `1px solid ${gridColor}`,
        borderRadius: "0.75rem",
        color: isDark ? "#f8fafc" : "#0f172a",
    };

    if (analyticsQuery.isPending) {
        return <p className="p-4">Loading business analytics...</p>;
    }

    if (analyticsQuery.isError) {
        return (
            <Card className="m-0 border-red-200 dark:border-red-900">
                <h2 className="text-red-700 dark:text-red-300">Could not load analytics</h2>
                <p className="mt-2">{analyticsQuery.error.message}</p>
            </Card>
        );
    }

    const analytics = analyticsQuery.data;
    const metrics = [
        {
            label: "Total members",
            value: analytics.total_members,
            detail: "Completed member profiles",
            icon: UsersRound,
            colors: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
        },
        {
            label: "Active memberships",
            value: analytics.active_members,
            detail: "Valid today",
            icon: CreditCard,
            colors: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
        },
        {
            label: "Members today",
            value: analytics.check_ins_today,
            detail: "Unique members checked in today",
            icon: CalendarCheck,
            colors: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
        },
        {
            label: "Membership sales",
            value: Number(analytics.monthly_membership_revenue).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }),
            detail: `${analytics.memberships_sold_this_month} memberships this month`,
            icon: Activity,
            colors: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
        },
    ];

    const attendance = analytics.daily_attendance_last_7_days.map((day) => ({
        ...day,
        date: new Intl.DateTimeFormat(undefined, { weekday: "short" })
            .format(new Date(`${day.date}T00:00:00`)),
    }));

    return (
        <main className="min-h-full rounded-2xl bg-slate-50 p-1 dark:bg-slate-950 sm:p-2">
            <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="mb-1 font-medium uppercase tracking-wide text-orange-600 dark:text-orange-400">Business overview</p>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Welcome back</h1>
                    <p className="mt-1 text-slate-500 dark:text-slate-400">Membership and attendance performance.</p>
                </div>
                <div className="w-fit rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                    {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date())}
                </div>
            </header>

            <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Business metrics">
                {metrics.map(({ label, value, detail, icon: Icon, colors }) => (
                    <Card key={label} className="m-0 flex min-h-40 flex-col justify-between p-5">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
                                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</p>
                            </div>
                            <span className={`rounded-xl p-3 ${colors}`}>
                                <Icon size={22} />
                            </span>
                        </div>
                        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{detail}</p>
                    </Card>
                ))}
            </section>

            <section className="grid gap-4 xl:grid-cols-2">
                <Card className="m-0 p-4 sm:p-6">
                    <div className="mb-4">
                        <h2 className="text-slate-900 dark:text-white">Daily attendance</h2>
                        <p className="mt-1">Unique members checked in each day over the last seven days</p>
                    </div>
                    <ResponsiveContainer width="100%" height={280}>
                        <AreaChart data={attendance} margin={{ top: 10, right: 12, bottom: 0, left: -18 }}>
                            <defs>
                                <linearGradient id="attendance-fill" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.35} />
                                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid stroke={gridColor} strokeDasharray="4 4" vertical={false} />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 12 }} />
                            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 12 }} />
                            <Tooltip contentStyle={tooltipStyle} />
                            <Area
                                type="monotone"
                                dataKey="check_ins"
                                name="Unique members"
                                stroke="#f97316"
                                strokeWidth={3}
                                fill="url(#attendance-fill)"
                                activeDot={{ r: 5 }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </Card>

                <Card className="m-0 p-4 sm:p-6">
                    <div className="mb-4">
                        <h2 className="text-slate-900 dark:text-white">Package sales</h2>
                        <p className="mt-1">Memberships issued this month by package</p>
                    </div>
                    {analytics.membership_sales_by_package.length ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart
                                data={analytics.membership_sales_by_package}
                                margin={{ top: 10, right: 12, bottom: 0, left: -18 }}
                            >
                                <CartesianGrid stroke={gridColor} strokeDasharray="4 4" vertical={false} />
                                <XAxis dataKey="package__name" axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 12 }} />
                                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 12 }} />
                                <Tooltip contentStyle={tooltipStyle} />
                                <Bar dataKey="sales" name="Memberships" fill="#6366f1" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex h-[280px] items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                            No membership sales recorded this month.
                        </div>
                    )}
                </Card>
            </section>

            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                Membership sales show the recorded package price, not verified payment transactions.
            </p>
        </main>
    );
}

export default Dashboard;
