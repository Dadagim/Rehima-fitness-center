import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../../components/UI/Button.jsx";
import Card from "../../components/UI/Card.jsx";
import Pagination from "../../components/UI/Pagination.jsx";
import {
    getStaffExpiringMemberships,
    getStaffNotifications,
    markNotificationRead,
} from "../../api/membershipApi.js";

function StaffNotificationsPage() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const [notificationsPage, setNotificationsPage] = useState(1);
    const [expiringPage, setExpiringPage] = useState(1);
    const notificationsQuery = useQuery({
        queryKey: ["staff-notifications", notificationsPage],
        queryFn: () => getStaffNotifications(notificationsPage),
    });
    const expiringMembershipsQuery = useQuery({
        queryKey: ["staff-expiring-memberships", expiringPage],
        queryFn: () => getStaffExpiringMemberships(expiringPage),
    });
    const readMutation = useMutation({
        mutationFn: markNotificationRead,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff-notifications"] }),
        onError: (error) => toast.error(error.response?.data?.detail || error.message),
    });

    function openMembershipCreation(notification) {
        const params = new URLSearchParams({
            createMembershipFor: String(notification.member_profile_id),
            memberName: notification.member_name,
            memberReady: String(notification.member_ready_for_membership),
        });
        navigate({ pathname: "/staff/members", search: `?${params.toString()}` });
    }

    return (
        <main className="mx-auto w-full max-w-4xl">
            <header className="mb-6">
                <p className="font-medium uppercase tracking-wide text-orange-600 dark:text-orange-400">Staff workspace</p>
                <h1 className="mt-1 text-2xl sm:text-3xl">Member notifications</h1>
                <p className="mt-2">Review upcoming membership expirations and new member registrations.</p>
            </header>

            <section
                aria-labelledby="expiring-memberships-heading"
                className="mb-8 rounded-2xl border border-amber-300 bg-amber-50/60 p-4 dark:border-amber-900 dark:bg-amber-950/20 sm:p-5"
            >
                <div className="mb-4 border-b border-amber-200 pb-4 dark:border-amber-900">
                    <p className="text-xs font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">Needs attention</p>
                    <h2 id="expiring-memberships-heading" className="mt-1 text-slate-900 dark:text-slate-100">
                        Memberships expiring soon
                    </h2>
                    <p className="mt-1">Active memberships expiring in fewer than five days.</p>
                </div>
                {expiringMembershipsQuery.isPending && <p>Loading expiring memberships...</p>}
                {expiringMembershipsQuery.isError && (
                    <p role="alert" className="text-red-700 dark:text-red-300">
                        {expiringMembershipsQuery.error.message}
                    </p>
                )}
                {!expiringMembershipsQuery.isPending
                    && !expiringMembershipsQuery.isError
                    && expiringMembershipsQuery.data?.results?.length === 0 && (
                    <p>No active memberships are expiring in fewer than five days.</p>
                )}
                <div className="grid gap-3">
                    {expiringMembershipsQuery.data?.results?.map((membership) => (
                        <Card
                            key={membership.id}
                            className="m-0 flex flex-col gap-3 border-amber-200 bg-white sm:flex-row sm:items-center sm:justify-between dark:border-amber-900 dark:bg-slate-900"
                        >
                            <div>
                                <h3 className="text-slate-900 dark:text-slate-100">{membership.member_name}</h3>
                                <p className="mt-1">
                                    {membership.package.name} · Expires {membership.end_date}
                                </p>
                                <p className="mt-1 text-sm font-medium text-amber-800 dark:text-amber-300">
                                    {membership.days_remaining === 0
                                        ? "Expires today"
                                        : `${membership.days_remaining} ${membership.days_remaining === 1 ? "day" : "days"} remaining`}
                                </p>
                            </div>
                            <Link
                                className="inline-flex w-fit text-sm font-medium text-orange-600 hover:text-orange-700 dark:text-orange-400"
                                to={`/profile/${membership.member_profile_id}`}
                            >
                                View member
                            </Link>
                        </Card>
                    ))}
                </div>
                <Pagination
                    page={expiringMembershipsQuery.data}
                    currentPage={expiringPage}
                    onPageChange={setExpiringPage}
                />
            </section>

            <section aria-labelledby="new-member-notifications-heading">
                <div className="mb-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                    <h2 id="new-member-notifications-heading" className="text-slate-900 dark:text-slate-100">
                        New member registrations
                    </h2>
                    <p className="mt-1">Start setting up a membership from a member’s notification.</p>
                </div>
                {notificationsQuery.isPending && <p>Loading notifications...</p>}
                {notificationsQuery.isError && (
                    <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700 dark:bg-red-950 dark:text-red-200">
                        {notificationsQuery.error.message}
                    </p>
                )}
                {!notificationsQuery.isPending && notificationsQuery.data?.results?.length === 0 && (
                    <Card className="m-0"><p>No new member notifications.</p></Card>
                )}
                <div className="grid gap-3">
                    {notificationsQuery.data?.results?.map((notification) => (
                        <Card key={notification.id} className="m-0 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="font-medium text-slate-900 dark:text-slate-100">{notification.message}</p>
                                <p className="mt-1">{new Date(notification.created_at).toLocaleString()}</p>
                                {notification.member_profile_id && (
                                    <Link
                                        className="mt-2 inline-flex text-sm font-medium text-orange-600 hover:text-orange-700 dark:text-orange-400"
                                        to={`/profile/${notification.member_profile_id}`}
                                    >
                                        View member profile
                                    </Link>
                                )}
                                {!notification.member_ready_for_membership && (
                                    <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">
                                        The member must complete their profile before a package can be issued.
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                {notification.member_profile_id && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => openMembershipCreation(notification)}
                                    >
                                        Create membership
                                    </Button>
                                )}
                                {notification.is_read ? (
                                    <span className="text-sm text-slate-500">Read</span>
                                ) : (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={readMutation.isPending}
                                        onClick={() => readMutation.mutate(notification.id)}
                                    >
                                        Mark read
                                    </Button>
                                )}
                            </div>
                        </Card>
                    ))}
                </div>
                <Pagination
                    page={notificationsQuery.data}
                    currentPage={notificationsPage}
                    onPageChange={setNotificationsPage}
                />
            </section>
        </main>
    );
}

export default StaffNotificationsPage;
