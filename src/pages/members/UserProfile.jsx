import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock3, Dumbbell, Mail, Phone, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../../components/UI/Button.jsx";
import Card from "../../components/UI/Card.jsx";
import Input from "../../components/UI/Input.jsx";
import Modal from "../../components/UI/Modal.jsx";
import { getMemberProfile, linkMemberAccount, setMemberBlocked } from "../../api/membershipApi.js";

function formatDate(value) {
    if (!value) return "Not available";
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" })
        .format(new Date(`${value.slice(0, 10)}T00:00:00`));
}

function formatDateTime(value) {
    if (!value) return "No gym visits recorded";
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(new Date(value));
}

function UserProfile() {
    const { id } = useParams();
    const [linkModalOpen, setLinkModalOpen] = useState(false);
    const [usernameOrEmail, setUsernameOrEmail] = useState("");
    const queryClient = useQueryClient();
    const profileQuery = useQuery({
        queryKey: ["member-profile", id],
        queryFn: () => getMemberProfile(id),
        enabled: Boolean(id),
    });
    const linkMutation = useMutation({
        mutationFn: () => linkMemberAccount(id, usernameOrEmail.trim()),
        onSuccess: () => {
            toast.success("Account linked. Membership history is preserved.");
            setLinkModalOpen(false);
            setUsernameOrEmail("");
            queryClient.invalidateQueries({ queryKey: ["member-profile", id] });
            queryClient.invalidateQueries({ queryKey: ["staff-members"] });
        },
        onError: (error) => {
            const detail = error.response?.data?.detail
                || error.response?.data?.username_or_email?.[0]
                || error.message;
            toast.error(detail);
        },
    });
    const blockMutation = useMutation({
        mutationFn: (blocked) => setMemberBlocked(id, blocked),
        onSuccess: (profile) => {
            queryClient.setQueryData(["member-profile", id], (current) => ({
                ...current,
                profile,
            }));
            queryClient.invalidateQueries({ queryKey: ["staff-members"] });
            queryClient.invalidateQueries({ queryKey: ["staff-active-members"] });
            toast.success(profile.is_blocked ? "Member access blocked." : "Member access restored.");
        },
        onError: (error) => toast.error(error.response?.data?.detail || error.message),
    });

    if (profileQuery.isPending) {
        return <p className="p-4">Loading member profile...</p>;
    }

    if (profileQuery.isError) {
        return (
            <Card className="mx-auto max-w-4xl border-red-200 dark:border-red-900">
                <h1 className="text-red-700 dark:text-red-300">Could not load member profile</h1>
                <p className="mt-2">{profileQuery.error.response?.data?.detail || profileQuery.error.message}</p>
                <Link to="/staff/members" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-orange-600 dark:text-orange-400">
                    <ArrowLeft size={16} /> Back to members
                </Link>
            </Card>
        );
    }

    const { user, profile, membership_history: membershipHistory, last_attendance: lastAttendance } = profileQuery.data;
    const initials = (profile.full_name || user?.username || profile.member_number)
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();

    return (
        <main className="mx-auto w-full max-w-6xl">
            <Link
                to="/staff/members"
                className="mb-5 inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-orange-700 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-orange-300"
            >
                <ArrowLeft size={16} />
                Back to active members
            </Link>

            {!profile.has_login && (
                <Card className="mb-5 flex flex-wrap items-center justify-between gap-3 border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950/20">
                    <div>
                        <h2 className="text-slate-900 dark:text-slate-100">Staff-managed member</h2>
                        <p className="mt-1">Link the member's registered username or email to this permanent member record.</p>
                    </div>
                    <Button type="button" onClick={() => setLinkModalOpen(true)}>
                        Link registered account
                    </Button>
                </Card>
            )}
            <Modal
                open={linkModalOpen}
                onClose={() => setLinkModalOpen(false)}
                title="Link registered account"
            >
                <form
                    className="grid gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        linkMutation.mutate();
                    }}
                >
                    <p>
                        Ask the member to register, then match the account by username or email. Their existing member number and membership history stay the same.
                    </p>
                    <Input
                        label="Registered username or email"
                        value={usernameOrEmail}
                        onChange={(event) => setUsernameOrEmail(event.target.value)}
                        required
                    />
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setLinkModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={linkMutation.isPending || !usernameOrEmail.trim()}>
                            {linkMutation.isPending ? "Linking..." : "Link account"}
                        </Button>
                    </div>
                </form>
            </Modal>

            {profile.is_blocked && (
                <Card className="mb-5 border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950/30">
                    <p className="font-semibold text-red-800 dark:text-red-200">
                        Member access is blocked. They cannot sign in or check in.
                    </p>
                </Card>
            )}
            <Card className="m-0 overflow-hidden p-0">
                <div className="bg-gradient-to-r from-orange-600 to-amber-500 p-6 sm:p-8">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                        {profile.profile_picture ? (
                            <img
                                src={profile.profile_picture}
                                alt={`${profile.full_name || user?.username || "Member"}'s profile`}
                                className="h-24 w-24 rounded-2xl border-4 border-white/70 object-cover shadow-md"
                            />
                        ) : (
                            <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white/70 bg-white/90 text-2xl font-bold text-orange-700 shadow-md">
                                {initials}
                            </div>
                        )}
                        <div className="min-w-0 text-white">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-100">Member profile</p>
                            <h1 className="mt-1 break-words text-2xl text-white sm:text-3xl">
                                {profile.full_name || user?.username || profile.member_number}
                            </h1>
                            <p className="mt-2 text-sm text-orange-50">
                                {profile.member_number}{user?.username ? ` · @${user.username}` : " · Staff-managed member"}
                            </p>
                        </div>
                        <div className="sm:ml-auto sm:text-right">
                            <p className="text-xs font-medium uppercase tracking-wide text-orange-100">Member since</p>
                            <p className="mt-1 font-semibold text-white">{formatDate(profile.created_at)}</p>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={blockMutation.isPending}
                                onClick={() => blockMutation.mutate(!profile.is_blocked)}
                                className="mt-3"
                            >
                                {blockMutation.isPending
                                    ? "Updating..."
                                    : profile.is_blocked ? "Unblock member" : "Block member"}
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                        <Mail size={18} className="mt-0.5 shrink-0 text-orange-600 dark:text-orange-400" />
                        <div className="min-w-0">
                            <p className="text-xs font-medium uppercase tracking-wide">Email</p>
                            <p className="mt-1 break-all font-medium text-slate-800 dark:text-slate-200">{profile.email || "Not provided"}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                        <Phone size={18} className="mt-0.5 shrink-0 text-orange-600 dark:text-orange-400" />
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide">Phone</p>
                            <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">{profile.phone_number || "Not provided"}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                        <Dumbbell size={18} className="mt-0.5 shrink-0 text-orange-600 dark:text-orange-400" />
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide">Weekly goal</p>
                            <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">
                                {profile.weekly_visit_goal ? `${profile.weekly_visit_goal} visits per week` : "Not provided"}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                        <UserRound size={18} className="mt-0.5 shrink-0 text-orange-600 dark:text-orange-400" />
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide">BMI</p>
                            <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">{profile.bmi || "Not provided"}</p>
                        </div>
                    </div>
                </div>
                {(profile.telegram_username || profile.profile_complete === false) && (
                    <div className="px-5 pb-5">
                        <p>
                            Telegram: <span className="font-medium text-slate-700 dark:text-slate-300">{profile.telegram_username || "Not provided"}</span>
                        </p>
                    </div>
                )}
            </Card>

            <section className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
                <Card className="m-0">
                    <div className="flex items-center gap-3">
                        <span className="rounded-xl bg-blue-100 p-3 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                            <Clock3 size={20} />
                        </span>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wide">Last gym visit</p>
                            <h2 className="mt-1 text-slate-900 dark:text-slate-100">
                                {lastAttendance ? formatDateTime(lastAttendance.checked_in_at) : "No visits yet"}
                            </h2>
                        </div>
                    </div>
                    {lastAttendance && (
                        <p className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
                            Checked in using {lastAttendance.package_name} membership.
                        </p>
                    )}
                </Card>

                <Card className="m-0">
                    <div className="mb-4 flex items-center gap-3">
                        <span className="rounded-xl bg-orange-100 p-3 text-orange-700 dark:bg-orange-950 dark:text-orange-300">
                            <CalendarDays size={20} />
                        </span>
                        <div>
                            <h2 className="text-slate-900 dark:text-slate-100">Membership history</h2>
                            <p className="mt-1">Packages issued to this member.</p>
                        </div>
                    </div>
                    {!membershipHistory.length ? (
                        <p className="rounded-lg bg-slate-50 p-4 dark:bg-slate-950">No memberships have been issued yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {membershipHistory.map((membership) => (
                                <article
                                    key={membership.id}
                                    className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div>
                                        <h3 className="text-slate-900 dark:text-slate-100">{membership.package.name}</h3>
                                        <p className="mt-1">
                                            {formatDate(membership.start_date)} – {formatDate(membership.end_date)}
                                        </p>
                                        <p className="mt-1">Paid: {membership.price_paid}</p>
                                    </div>
                                    <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                            membership.status === "active"
                                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                                : membership.status === "frozen"
                                                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                                : membership.status === "expired"
                                                    ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                                    : "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                                        }`}>
                                            {membership.status}
                                        </span>
                                        {membership.status === "active" && (
                                            <p>{membership.days_remaining} days remaining</p>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </Card>
            </section>
        </main>
    );
}

export default UserProfile;
