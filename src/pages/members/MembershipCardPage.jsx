import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, CalendarDays, CreditCard } from "lucide-react";
import Card from "../../components/UI/Card.jsx";
import { getMyMemberships } from "../../api/membershipApi.js";

function formatDate(value) {
    if (!value) return "Not available";
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" })
        .format(new Date(`${value}T00:00:00`));
}

function MembershipCardPage() {
    const membershipsQuery = useQuery({
        queryKey: ["my-memberships"],
        queryFn: getMyMemberships,
    });

    return (
        <main className="mx-auto w-full max-w-5xl">
            <Link
                to="/member"
                className="mb-5 inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-orange-700 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-orange-300"
            >
                <ArrowLeft size={16} />
                Back to my profile
            </Link>
            <header className="mb-6">
                <p className="font-medium uppercase tracking-wide text-orange-600 dark:text-orange-400">Member area</p>
                <h1 className="mt-1 text-2xl sm:text-3xl">Membership history</h1>
                <p className="mt-2">See your current and previous membership packages.</p>
            </header>

            {membershipsQuery.isPending && <p>Loading your memberships...</p>}
            {membershipsQuery.isError && (
                <Card className="m-0 border-red-200 dark:border-red-900">
                    <p role="alert" className="text-red-700 dark:text-red-300">
                        {membershipsQuery.error.response?.data?.detail || membershipsQuery.error.message}
                    </p>
                </Card>
            )}
            {!membershipsQuery.isPending && membershipsQuery.data?.length === 0 && (
                <Card className="m-0 text-center">
                    <CreditCard size={30} className="mx-auto text-orange-500" />
                    <h2 className="mt-3 text-slate-900 dark:text-slate-100">No memberships yet</h2>
                    <p className="mt-1">Memberships assigned to your account will appear here.</p>
                </Card>
            )}

            <div className="grid gap-4 lg:grid-cols-2">
                {membershipsQuery.data?.map((membership) => {
                    const active = membership.status === "active";
                    return (
                        <Card key={membership.id} className="m-0 overflow-hidden p-0">
                            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 p-5 dark:border-slate-800">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-orange-600 dark:text-orange-400">Membership package</p>
                                    <h2 className="mt-2 text-xl text-slate-900 dark:text-white">{membership.package.name}</h2>
                                </div>
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    active
                                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                        : membership.status === "frozen"
                                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                            : membership.status === "upcoming"
                                            ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                }`}>
                                    {membership.status}
                                </span>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                                <div className="space-y-2">
                                    <p className="flex items-center gap-2">
                                        <CalendarDays size={15} />
                                        {formatDate(membership.start_date)} – {formatDate(membership.end_date)}
                                    </p>
                                    <p>Package price: {membership.price_paid}</p>
                                    {active && <p>{membership.days_remaining} days remaining</p>}
                                    {membership.status === "frozen" && (
                                        <p className="text-amber-700 dark:text-amber-300">
                                            {membership.days_remaining} days paused · Contact gym staff to unfreeze.
                                        </p>
                                    )}
                                </div>
                                {active && (
                                    <span className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                        Currently active
                                    </span>
                                )}
                            </div>
                        </Card>
                    );
                })}
            </div>
        </main>
    );
}

export default MembershipCardPage;
