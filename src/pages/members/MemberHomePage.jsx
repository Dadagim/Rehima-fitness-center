import { useContext } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import {
    ArrowRight,
    CalendarCheck2,
    Clock3,
    Flame,
    Footprints,
    UserRound,
} from "lucide-react";
import { AuthContext } from "../../AuthContext.jsx";
import Card from "../../components/UI/Card.jsx";
import { getMemberDashboard } from "../../api/membershipApi.js";

function formatDate(value) {
    if (!value) return "Not available";
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" })
        .format(new Date(`${value}T00:00:00`));
}

function MemberHomePage() {
    const { user } = useContext(AuthContext);
    const dashboardQuery = useQuery({
        queryKey: ["member-dashboard"],
        queryFn: getMemberDashboard,
    });

    if (dashboardQuery.isPending) {
        return <p className="p-4">Loading your profile...</p>;
    }

    if (dashboardQuery.isError) {
        return (
            <Card className="mx-auto max-w-4xl border-red-200 dark:border-red-900">
                <h1 className="text-red-700 dark:text-red-300">Could not load your profile</h1>
                <p className="mt-2">{dashboardQuery.error.response?.data?.detail || dashboardQuery.error.message}</p>
            </Card>
        );
    }

    const {
        profile,
        weekly_visit_goal: weeklyGoal,
        visits_this_week: visitsThisWeek,
        streak_weeks: streakWeeks,
        attendance_last_28_days: attendance,
        active_memberships: memberships,
        expiring_memberships: expiringMemberships,
        last_attendance: lastAttendance,
    } = dashboardQuery.data;
    const attendanceProgress = weeklyGoal
        ? Math.min(100, Math.round((visitsThisWeek / weeklyGoal) * 100))
        : 0;
    const initials = (profile.full_name || user?.username || "M")
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();

    return (
        <main className="mx-auto w-full max-w-6xl">
            <header className="mb-6 flex flex-col gap-4 rounded-2xl bg-gradient-to-br from-orange-600 to-amber-500 p-5 text-white shadow-sm sm:flex-row sm:items-center sm:p-7">
                {profile.profile_picture ? (
                    <img
                        src={profile.profile_picture}
                        alt=""
                        className="h-20 w-20 rounded-2xl border-2 border-white/60 object-cover"
                    />
                ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-white/60 bg-white/90 text-xl font-bold text-orange-700">
                        {initials}
                    </div>
                )}
                <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-100">Member profile</p>
                    <h1 className="mt-1 break-words text-2xl text-white sm:text-3xl">
                        Welcome, {profile.full_name || user?.username}
                    </h1>
                    <p className="mt-1 text-orange-50">
                        {[
                            profile.email || user?.email,
                            profile.member_number && `Member no. ${profile.member_number}`,
                        ].filter(Boolean).join(" · ")}
                    </p>
                </div>
                <Link
                    to="/complete-profile"
                    className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/50 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                    <UserRound size={16} />
                    Edit profile
                </Link>
            </header>

            <section className="mb-6 grid gap-4 sm:grid-cols-2" aria-label="Attendance summary">
                <Card className="m-0 p-5">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="font-medium">Weekly attendance goal</p>
                            <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                                {visitsThisWeek}<span className="text-lg font-medium text-slate-400"> / {weeklyGoal || "—"}</span>
                            </p>
                            <p className="mt-1">gym days this week</p>
                        </div>
                        <span className="rounded-xl bg-blue-100 p-3 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                            <Footprints size={22} />
                        </span>
                    </div>
                    <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                            className="h-full rounded-full bg-blue-600 transition-all"
                            style={{ width: `${attendanceProgress}%` }}
                        />
                    </div>
                    <p className="mt-2">
                        {weeklyGoal
                            ? `${Math.max(0, weeklyGoal - visitsThisWeek)} more ${weeklyGoal - visitsThisWeek === 1 ? "day" : "days"} to reach your weekly goal`
                            : "Set a weekly goal in your profile to track progress"}
                    </p>
                </Card>

                <Card className="m-0 p-5">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="font-medium">Attendance streak</p>
                            <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                                {streakWeeks}<span className="ml-2 text-lg font-medium text-slate-500 dark:text-slate-400">
                                    {streakWeeks === 1 ? "week" : "weeks"}
                                </span>
                            </p>
                            <p className="mt-1">consecutive weeks meeting your goal</p>
                        </div>
                        <span className="rounded-xl bg-orange-100 p-3 text-orange-700 dark:bg-orange-950 dark:text-orange-300">
                            <Flame size={22} />
                        </span>
                    </div>
                    <p className="mt-4">
                        {lastAttendance
                            ? `Last visit ${new Date(lastAttendance.checked_in_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}`
                            : "Your first check-in will start your attendance history."}
                    </p>
                </Card>
            </section>

            {!!expiringMemberships.length && (
                <section className="mb-6" aria-label="Membership expiry reminders">
                    <h2 className="sr-only">Membership expiry reminders</h2>
                    <div className="grid gap-3">
                        {expiringMemberships.map((membership) => (
                            <Card
                                key={membership.id}
                                className="m-0 border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30"
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                                            Membership expiring soon
                                        </p>
                                        <h3 className="mt-1 text-slate-900 dark:text-slate-100">
                                            {membership.package.name}
                                        </h3>
                                        <p className="mt-1">
                                            {membership.days_remaining === 0
                                                ? "Expires today"
                                                : `Expires in ${membership.days_remaining} ${membership.days_remaining === 1 ? "day" : "days"}`}
                                            {" · "}
                                            Valid through {formatDate(membership.end_date)}
                                        </p>
                                    </div>
                                    <Link
                                        to="/membership-history"
                                        className="inline-flex w-fit items-center gap-2 rounded-lg border border-amber-700 px-4 py-2 text-sm font-medium text-amber-800 transition hover:bg-amber-100 dark:border-amber-400 dark:text-amber-300 dark:hover:bg-amber-950"
                                    >
                                        View membership
                                        <ArrowRight size={16} />
                                    </Link>
                                </div>
                            </Card>
                        ))}
                    </div>
                </section>
            )}

            <section className="mb-6">
                <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                    <div>
                        <p className="font-medium uppercase tracking-wide text-orange-600 dark:text-orange-400">Your plan</p>
                        <h2 className="mt-1 text-xl text-slate-900 dark:text-white">Current memberships</h2>
                    </div>
                    <Link
                        to="/membership-history"
                        className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-orange-700 transition hover:bg-orange-50 dark:text-orange-300 dark:hover:bg-slate-900"
                    >
                        View membership history <ArrowRight size={16} />
                    </Link>
                </div>

                {!memberships.length ? (
                    <Card className="m-0 text-center">
                        <CalendarCheck2 size={28} className="mx-auto text-orange-500" />
                        <h3 className="mt-3 text-slate-900 dark:text-slate-100">No active membership yet</h3>
                        <p className="mt-1">Your staff will add a package once your profile is ready.</p>
                    </Card>
                ) : (
                    <div className="grid gap-4 lg:grid-cols-2">
                        {memberships.map((membership) => (
                            <Card key={membership.id} className="m-0 overflow-hidden p-0">
                                <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-5 dark:border-slate-800">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-orange-600 dark:text-orange-400">Rehima Fitness Center</p>
                                        <h3 className="mt-1 text-lg text-slate-900 dark:text-white">{membership.package.name}</h3>
                                    </div>
                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                        membership.status === "frozen"
                                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                    }`}>
                                        {membership.status}
                                    </span>
                                </div>
                                <div className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
                                    <div className="space-y-2">
                                        <p className="flex items-center gap-2">
                                            <Clock3 size={15} />
                                            {membership.days_remaining} days {membership.status === "frozen" ? "paused" : "remaining"}
                                        </p>
                                        {membership.status === "frozen" ? (
                                            <p className="text-amber-700 dark:text-amber-300">
                                                This membership is frozen. Please contact gym staff to resume it.
                                            </p>
                                        ) : (
                                            <p>Valid through {formatDate(membership.end_date)}</p>
                                        )}
                                        <p>Paid {membership.price_paid}</p>
                                    </div>
                                    {membership.status !== "frozen" && (
                                        <div className="mx-auto w-fit rounded-xl bg-white p-3">
                                        <QRCodeSVG value={membership.qr_token} size={132} level="M" title={`${membership.package.name} membership QR code`} />
                                        </div>
                                    )}
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </section>

            <section>
                <Card className="m-0">
                    <div className="mb-4">
                        <h2 className="text-slate-900 dark:text-white">Attendance calendar</h2>
                        <p className="mt-1">Your gym days over the past four weeks.</p>
                    </div>
                    <div className="grid grid-cols-7 gap-2" aria-label="Attendance for the last 28 days">
                        {attendance.map((day) => (
                            <div
                                key={day.date}
                                title={`${formatDate(day.date)}: ${day.attended ? "attended" : "no check-in"}`}
                                aria-label={`${formatDate(day.date)}: ${day.attended ? "attended" : "no check-in"}`}
                                className={`aspect-square rounded-md ${
                                    day.attended
                                        ? "bg-orange-500 ring-1 ring-orange-600 dark:bg-orange-400"
                                        : "bg-slate-100 dark:bg-slate-800"
                                }`}
                            />
                        ))}
                    </div>
                    <div className="mt-3 flex items-center justify-end gap-2">
                        <span className="text-xs">No visit</span>
                        <span className="h-3 w-3 rounded-sm bg-slate-100 dark:bg-slate-800" />
                        <span className="ml-2 text-xs">Gym day</span>
                        <span className="h-3 w-3 rounded-sm bg-orange-500 dark:bg-orange-400" />
                    </div>
                </Card>
            </section>
        </main>
    );
}

export default MemberHomePage;
