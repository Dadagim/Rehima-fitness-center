import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Plus } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../components/UI/Button.jsx";
import Card from "../../components/UI/Card.jsx";
import Input from "../../components/UI/Input.jsx";
import Modal from "../../components/UI/Modal.jsx";
import Pagination from "../../components/UI/Pagination.jsx";
import {
    createStaffMember,
    createMembership,
    freezeMembership,
    getActiveMembers,
    getMembers,
    getMembershipPackages,
    getStaffMemberships,
    unfreezeMembership,
} from "../../api/membershipApi.js";

function StaffMembersPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [memberModalOpen, setMemberModalOpen] = useState(false);
    const [memberForm, setMemberForm] = useState({
        account_type: "account",
        full_name: "",
        phone_number: "",
        email: "",
        weekly_visit_goal: "",
        height_cm: "",
        weight_kg: "",
        telegram_username: "",
    });
    const [memberPhoto, setMemberPhoto] = useState(null);
    const [createdCredentials, setCreatedCredentials] = useState(null);
    const [membershipModalOpen, setMembershipModalOpen] = useState(false);
    const [memberSearch, setMemberSearch] = useState("");
    const [debouncedMemberSearch, setDebouncedMemberSearch] = useState("");
    const [memberSearchPage, setMemberSearchPage] = useState(1);
    const [selectedMember, setSelectedMember] = useState(null);
    const [packageId, setPackageId] = useState("");
    const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
    const [issuedMembership, setIssuedMembership] = useState(null);
    const [activeMemberSearch, setActiveMemberSearch] = useState("");
    const [debouncedActiveMemberSearch, setDebouncedActiveMemberSearch] = useState("");
    const [activeMembersPage, setActiveMembersPage] = useState(1);
    const [membershipSearch, setMembershipSearch] = useState("");
    const [debouncedMembershipSearch, setDebouncedMembershipSearch] = useState("");
    const [membershipStatus, setMembershipStatus] = useState("");
    const [membershipsPage, setMembershipsPage] = useState(1);
    const queryClient = useQueryClient();
    const calculatedMemberBmi = memberForm.height_cm && memberForm.weight_kg
        ? (
            Number(memberForm.weight_kg)
            / ((Number(memberForm.height_cm) / 100) ** 2)
        ).toFixed(2)
        : "";

    const createMemberMutation = useMutation({
        mutationFn: createStaffMember,
        onSuccess: (result) => {
            setCreatedCredentials(result.temporary_password
                ? { username: result.profile.username, password: result.temporary_password }
                : null);
            setMemberModalOpen(false);
            setMemberForm({
                account_type: "account",
                full_name: "",
                phone_number: "",
                email: "",
                weekly_visit_goal: "",
                height_cm: "",
                weight_kg: "",
                telegram_username: "",
            });
            setMemberPhoto(null);
            toast.success("Member created.");
            queryClient.invalidateQueries({ queryKey: ["staff-members"] });
            queryClient.invalidateQueries({ queryKey: ["staff-active-members"] });
        },
        onError: (error) => {
            const data = error.response?.data;
            const message = data && typeof data === "object"
                ? Object.values(data).flat().find((value) => typeof value === "string")
                : data;
            toast.error(message || error.message || "Could not create member.");
        },
    });

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedMemberSearch(memberSearch.trim());
        }, 250);
        return () => clearTimeout(timer);
    }, [memberSearch]);

    useEffect(() => {
        setMemberSearchPage(1);
    }, [debouncedMemberSearch]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedMembershipSearch(membershipSearch.trim());
        }, 250);
        return () => clearTimeout(timer);
    }, [membershipSearch]);

    useEffect(() => {
        setMembershipsPage(1);
    }, [debouncedMembershipSearch, membershipStatus]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedActiveMemberSearch(activeMemberSearch.trim());
        }, 250);
        return () => clearTimeout(timer);
    }, [activeMemberSearch]);

    useEffect(() => {
        setActiveMembersPage(1);
    }, [debouncedActiveMemberSearch]);

    useEffect(() => {
        const requestedProfileId = searchParams.get("createMembershipFor");
        if (!requestedProfileId) return;

        const profileId = Number(requestedProfileId);
        if (!Number.isSafeInteger(profileId) || profileId < 1) {
            setSearchParams({}, { replace: true });
            return;
        }

        setSelectedMember({
            id: profileId,
            full_name: searchParams.get("memberName") || `Member #${profileId}`,
            member_number: "",
            email: "",
            phone_number: "",
            ready_for_membership: searchParams.get("memberReady") === "true",
        });
        setMembershipModalOpen(true);
        setSearchParams({}, { replace: true });
    }, [searchParams, setSearchParams]);

    const membersQuery = useQuery({
        queryKey: ["staff-members", debouncedMemberSearch, memberSearchPage],
        queryFn: () => getMembers(debouncedMemberSearch, memberSearchPage),
        enabled: debouncedMemberSearch.length >= 2,
    });
    const activeMembersQuery = useQuery({
        queryKey: ["staff-active-members", activeMembersPage, debouncedActiveMemberSearch],
        queryFn: () => getActiveMembers(activeMembersPage, debouncedActiveMemberSearch),
    });
    const packagesQuery = useQuery({ queryKey: ["membership-packages"], queryFn: getMembershipPackages });
    const membershipsQuery = useQuery({
        queryKey: ["staff-memberships", debouncedMembershipSearch, membershipStatus, membershipsPage],
        queryFn: () => getStaffMemberships({
            search: debouncedMembershipSearch,
            status: membershipStatus,
            page: membershipsPage,
        }),
    });

    function refreshMembershipData() {
        queryClient.invalidateQueries({ queryKey: ["staff-memberships"] });
        queryClient.invalidateQueries({ queryKey: ["staff-active-members"] });
        queryClient.invalidateQueries({ queryKey: ["staff-expiring-memberships"] });
        queryClient.invalidateQueries({ queryKey: ["staff-analytics"] });
    }

    function updateMemberField(event) {
        setMemberForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    }

    function submitNewMember(event) {
        event.preventDefault();
        const data = { ...memberForm };
        if (memberPhoto) data.profile_picture = memberPhoto;
        createMemberMutation.mutate(data);
    }

    async function copyCredentials() {
        try {
            await navigator.clipboard.writeText(
                `Username: ${createdCredentials.username}\nTemporary password: ${createdCredentials.password}`,
            );
            toast.success("Temporary credentials copied.");
        } catch (error) {
            toast.error(error.message || "Could not copy credentials. Select and copy them manually.");
        }
    }

    const freezeMutation = useMutation({
        mutationFn: freezeMembership,
        onSuccess: () => {
            toast.success("Membership frozen.");
            refreshMembershipData();
        },
        onError: (error) => {
            toast.error(error.response?.data?.detail || error.message);
        },
    });

    const unfreezeMutation = useMutation({
        mutationFn: unfreezeMembership,
        onSuccess: () => {
            toast.success("Membership unfrozen and expiry extended.");
            refreshMembershipData();
        },
        onError: (error) => {
            toast.error(error.response?.data?.detail || error.message);
        },
    });

    const createMutation = useMutation({
        mutationFn: createMembership,
        onSuccess: (membership) => {
            setIssuedMembership(membership);
            setMembershipModalOpen(false);
            toast.success("Membership created.");
            queryClient.invalidateQueries({ queryKey: ["staff-memberships"] });
            queryClient.invalidateQueries({ queryKey: ["staff-active-members"] });
            queryClient.invalidateQueries({ queryKey: ["staff-expiring-memberships"] });
            queryClient.invalidateQueries({ queryKey: ["staff-analytics"] });
        },
        onError: (error) => {
            const detail = error.response?.data;
            toast.error(typeof detail === "string" ? detail : JSON.stringify(detail || error.message));
        },
    });

    function handleSubmit(event) {
        event.preventDefault();
        if (!selectedMember || !packageId) return;
        createMutation.mutate({
            member_profile_id: selectedMember.id,
            package_id: Number(packageId),
            start_date: startDate,
        });
    }

    const packages = packagesQuery.data || [];
    const isLoading = packagesQuery.isPending;
    const loadError = packagesQuery.error;
    const activeMembers = activeMembersQuery.data?.results || [];
    const activeSearchTerm = activeMemberSearch.trim().toLowerCase();
    const filteredActiveMembers = activeMembers.filter((member) => (
        [
            member.full_name,
            member.email,
            member.phone_number,
            ...member.active_memberships.map((membership) => membership.package.name),
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(activeSearchTerm)
    ));

    return (
        <main className="mx-auto w-full max-w-6xl">
            <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="font-medium uppercase tracking-wide text-orange-600 dark:text-orange-400">Staff workspace</p>
                    <h1 className="mt-1 text-2xl sm:text-3xl">Members and memberships</h1>
                    <p className="mt-2">Review member profiles and issue membership packages.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" onClick={() => setMemberModalOpen(true)}>
                        <Plus size={18} />
                        Add member
                    </Button>
                    <Button type="button" onClick={() => setMembershipModalOpen(true)}>
                        <Plus size={18} />
                        Create membership
                    </Button>
                </div>
            </header>

            {loadError && <p role="alert" className="mb-4 text-red-600">{loadError.message}</p>}

            <Modal
                open={memberModalOpen}
                onClose={() => setMemberModalOpen(false)}
                title="Add a member"
            >
                <form className="grid gap-4 sm:grid-cols-2" onSubmit={submitNewMember}>
                    <label className="grid gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 sm:col-span-2">
                        Member access
                        <select
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                            name="account_type"
                            value={memberForm.account_type}
                            onChange={updateMemberField}
                        >
                            <option value="account">Create login account (phone required)</option>
                            <option value="staff_only">Staff-managed record (no phone/login)</option>
                        </select>
                    </label>
                    <Input
                        label="Full name"
                        name="full_name"
                        value={memberForm.full_name}
                        onChange={updateMemberField}
                        required
                    />
                    <Input
                        label={memberForm.account_type === "account" ? "Phone number" : "Phone number (optional)"}
                        name="phone_number"
                        type="tel"
                        value={memberForm.phone_number}
                        onChange={updateMemberField}
                        required={memberForm.account_type === "account"}
                    />
                    {memberForm.account_type === "account" && (
                        <Input
                            label="Email (optional)"
                            name="email"
                            type="email"
                            value={memberForm.email}
                            onChange={updateMemberField}
                        />
                    )}
                    <label className="grid gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                        Planned visits per week
                        <select
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                            name="weekly_visit_goal"
                            value={memberForm.weekly_visit_goal}
                            onChange={updateMemberField}
                            required
                        >
                            <option value="">Select days</option>
                            {[1, 2, 3, 4, 5, 6, 7].map((days) => (
                                <option key={days} value={days}>{days} {days === 1 ? "day" : "days"}</option>
                            ))}
                        </select>
                    </label>
                    <label className="grid gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                        Profile photo {memberForm.account_type === "staff_only" ? "(required)" : "(optional)"}
                        <input
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            required={memberForm.account_type === "staff_only"}
                            onChange={(event) => setMemberPhoto(event.target.files?.[0] || null)}
                        />
                    </label>
                    <Input
                        label="Height in cm (optional)"
                        name="height_cm"
                        type="number"
                        min="50"
                        max="250"
                        step="0.1"
                        value={memberForm.height_cm}
                        onChange={updateMemberField}
                    />
                    <Input
                        label="Weight in kg (optional)"
                        name="weight_kg"
                        type="number"
                        min="20"
                        max="350"
                        step="0.1"
                        value={memberForm.weight_kg}
                        onChange={updateMemberField}
                    />
                    <Input
                        className="sm:col-span-2"
                        label="Telegram username (optional)"
                        name="telegram_username"
                        value={memberForm.telegram_username}
                        onChange={updateMemberField}
                    />
                    <p className="sm:col-span-2">
                        {calculatedMemberBmi
                            ? `Calculated BMI: ${calculatedMemberBmi}. `
                            : "BMI is optional. "}
                        Enter both measurements to calculate it; height and weight are not stored.
                    </p>
                    <div className="flex flex-col-reverse justify-end gap-2 sm:col-span-2 sm:flex-row">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={createMemberMutation.isPending}
                            onClick={() => setMemberModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={createMemberMutation.isPending}>
                            {createMemberMutation.isPending ? "Saving..." : "Save member"}
                        </Button>
                    </div>
                </form>
            </Modal>
            {createdCredentials && (
                <Card className="mb-6 border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30">
                    <h2 className="text-slate-900 dark:text-slate-100">Give these temporary credentials to the member</h2>
                    <p className="mt-1">This password is shown only now. Ask the member to change it at first sign-in.</p>
                    <div className="mt-3 grid gap-2 rounded-lg bg-white p-3 font-mono text-sm dark:bg-slate-900">
                        <p>Username: {createdCredentials.username}</p>
                        <p className="break-all">Temporary password: {createdCredentials.password}</p>
                    </div>
                    <Button className="mt-3" type="button" variant="outline" onClick={copyCredentials}>
                        Copy credentials
                    </Button>
                </Card>
            )}

            <Modal
                open={membershipModalOpen}
                onClose={() => setMembershipModalOpen(false)}
                title="Create membership"
            >
                    <form className="grid gap-4" onSubmit={handleSubmit}>
                        <div className="grid gap-2">
                            <Input
                                label="Find a member"
                                type="search"
                                placeholder="Search name, email, phone, or username"
                                value={memberSearch}
                                onChange={(event) => setMemberSearch(event.target.value)}
                                disabled={isLoading}
                            />
                            {selectedMember && (
                                <div className="rounded-lg border border-orange-300 bg-orange-50 p-3 text-sm dark:border-orange-800 dark:bg-orange-950/40">
                                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                                        Selected: {selectedMember.full_name || `Member #${selectedMember.member_number}`}
                                    </p>
                                    <p>{[selectedMember.member_number, selectedMember.email, selectedMember.phone_number].filter(Boolean).join(" · ")}</p>
                                    {selectedMember.ready_for_membership === false && (
                                        <p className="mt-2 text-amber-800 dark:text-amber-300">
                                            Complete the member profile before issuing a membership.
                                        </p>
                                    )}
                                    <button
                                        type="button"
                                        className="mt-1 font-medium text-orange-700 hover:underline dark:text-orange-300"
                                        onClick={() => setSelectedMember(null)}
                                    >
                                        Change member
                                    </button>
                                </div>
                            )}
                            {memberSearch.trim().length < 2 && (
                                <p className="text-sm">Type at least 2 characters to search members.</p>
                            )}
                            {memberSearch.trim().length >= 2
                                && memberSearch.trim() !== debouncedMemberSearch
                                && <p className="text-sm">Searching members...</p>}
                            {membersQuery.isFetching && <p className="text-sm">Loading matches...</p>}
                            {membersQuery.isError && (
                                <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                                    {membersQuery.error.message}
                                </p>
                            )}
                            {debouncedMemberSearch.length >= 2
                                && !membersQuery.isFetching
                                && !membersQuery.isError
                                && membersQuery.data?.results?.length === 0
                                && <p className="text-sm">No members match that search.</p>}
                            {!!membersQuery.data?.results?.length && (
                                <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700">
                                    {membersQuery.data.results.map((member) => (
                                        <button
                                            key={member.id}
                                            type="button"
                                            disabled={!member.ready_for_membership}
                                            aria-pressed={selectedMember?.id === member.id}
                                            onClick={() => setSelectedMember(member)}
                                            className={`flex w-full flex-col border-b border-slate-100 px-3 py-2 text-left last:border-b-0 dark:border-slate-800 ${
                                                member.ready_for_membership
                                                    ? "hover:bg-orange-50 dark:hover:bg-slate-800"
                                                    : "cursor-not-allowed opacity-50"
                                            }`}
                                        >
                                            <span className="font-medium text-slate-900 dark:text-slate-100">
                                                {member.full_name || `Member #${member.member_number}`}
                                            </span>
                                            <span className="text-xs">
                                                {[member.member_number, member.email, member.phone_number].filter(Boolean).join(" · ")}
                                                {!member.ready_for_membership && " · Profile incomplete"}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                            <Pagination
                                page={membersQuery.data}
                                currentPage={memberSearchPage}
                                onPageChange={setMemberSearchPage}
                            />
                        </div>
                        <label className="grid gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                            Membership package
                            <select
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                value={packageId}
                                onChange={(event) => setPackageId(event.target.value)}
                                disabled={isLoading}
                                required
                            >
                                <option value="">Select a package</option>
                                {packages.map((membershipPackage) => (
                                    <option key={membershipPackage.id} value={membershipPackage.id}>
                                        {membershipPackage.name} · {membershipPackage.duration_days} days · {membershipPackage.price}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <Input
                            label="Membership start date"
                            type="date"
                            value={startDate}
                            onChange={(event) => setStartDate(event.target.value)}
                            required
                        />
                        <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={createMutation.isPending}
                                onClick={() => setMembershipModalOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={
                                    createMutation.isPending
                                    || isLoading
                                    || !selectedMember
                                    || selectedMember.ready_for_membership === false
                                    || !packageId
                                    || !packages.length
                                }
                            >
                                {createMutation.isPending ? "Creating..." : "Create membership"}
                            </Button>
                        </div>
                        {!isLoading && !packages.length && <p>Create an active package before issuing a membership.</p>}
                    </form>
            </Modal>
            {issuedMembership && (
                <Card className="mb-6 text-center">
                    <h2 className="text-slate-900 dark:text-slate-100">Membership created</h2>
                    <p className="my-2">{issuedMembership.member_name} · {issuedMembership.package.name}</p>
                    <div className="mx-auto my-4 w-fit rounded-xl bg-white p-3">
                        <QRCodeSVG value={issuedMembership.qr_token} size={176} title="New membership QR code" />
                    </div>
                    <p className="break-all text-xs">QR token: {issuedMembership.qr_token}</p>
                </Card>
            )}
            <section
                aria-labelledby="active-members-heading"
                className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-sm dark:border-emerald-900/70 dark:bg-emerald-950/10 sm:p-5"
            >
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-emerald-200 pb-4 dark:border-emerald-900/70">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">Current access</p>
                        <h2 id="active-members-heading" className="mt-1 text-slate-900 dark:text-slate-100">Active members</h2>
                        <p className="mt-1">Members with a valid membership today.</p>
                    </div>
                    <Input
                        className="sm:min-w-64"
                        type="search"
                        label="Filter active members"
                        placeholder="Name, email, phone, package"
                        value={activeMemberSearch}
                        onChange={(event) => setActiveMemberSearch(event.target.value)}
                    />
                    {!activeMembersQuery.isPending && (
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                            {activeMembersQuery.data?.count || 0} active
                        </span>
                    )}
                </div>
                {activeMembersQuery.isPending && <p>Loading active members...</p>}
                {activeMembersQuery.isError && (
                    <p role="alert" className="mb-3 text-red-600 dark:text-red-400">
                        {activeMembersQuery.error.message}
                    </p>
                )}
                {!activeMembersQuery.isPending && activeMembers.length === 0 && (
                    <Card className="m-0"><p>No members have an active membership today.</p></Card>
                )}
                {!activeMembersQuery.isPending && activeMembers.length > 0 && filteredActiveMembers.length === 0 && (
                    <Card className="m-0"><p>No active members match this filter.</p></Card>
                )}
                <div className="grid gap-3">
                    {filteredActiveMembers.map((member) => {
                        const activeMembership = member.active_memberships[0];
                        const initials = (member.full_name || member.email || "M")
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((part) => part[0])
                            .join("")
                            .toUpperCase();

                        return (
                            <Link
                                key={member.id}
                                to={`/profile/${member.id}`}
                                className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                            >
                                <Card className="m-0 flex flex-col gap-4 transition hover:border-orange-300 hover:shadow-md dark:hover:border-orange-700 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex min-w-0 items-center gap-3">
                                        {member.profile_picture ? (
                                            <img
                                                src={member.profile_picture}
                                                alt=""
                                                className="h-12 w-12 shrink-0 rounded-full object-cover"
                                            />
                                        ) : (
                                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-700 dark:bg-orange-950 dark:text-orange-300">
                                                {initials}
                                            </span>
                                        )}
                                        <div className="min-w-0">
                                            <h3 className="truncate text-slate-900 dark:text-slate-100">
                                                {member.full_name || member.email || "Member"}
                                            </h3>
                                            <p className="mt-1 truncate">
                                                {member.member_number} · {member.phone_number || "No phone number"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                                        <div className="sm:text-right">
                                            <p className="font-medium text-slate-800 dark:text-slate-200">
                                                {activeMembership.package.name}
                                            </p>
                                            <p className="mt-1">
                                                {activeMembership.days_remaining} days left · Expires {activeMembership.end_date}
                                            </p>
                                        </div>
                                        <ArrowUpRight
                                            size={18}
                                            className="shrink-0 text-slate-400 transition group-hover:text-orange-600"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </Card>
                            </Link>
                        );
                    })}
                </div>
                <Pagination
                    page={activeMembersQuery.data}
                    currentPage={activeMembersPage}
                    onPageChange={setActiveMembersPage}
                />
            </section>

            <section
                aria-labelledby="recent-memberships-heading"
                className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5"
            >
                <div className="mb-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Package records</p>
                    <h2 id="recent-memberships-heading" className="mt-1 text-slate-900 dark:text-slate-100">Recent memberships</h2>
                    <p className="mt-1">Search membership history and manage current packages.</p>
                </div>
                <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
                    <Input
                        type="search"
                        label="Search memberships"
                        placeholder="Member name, email, or package"
                        value={membershipSearch}
                        onChange={(event) => setMembershipSearch(event.target.value)}
                    />
                    <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                        Filter by status
                        <select
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                            value={membershipStatus}
                            onChange={(event) => setMembershipStatus(event.target.value)}
                        >
                            <option value="">All statuses</option>
                            <option value="active">Active</option>
                            <option value="upcoming">Upcoming</option>
                            <option value="expired">Expired</option>
                            <option value="frozen">Frozen</option>
                        </select>
                    </label>
                </div>
                {membershipsQuery.isPending && <p>Loading memberships...</p>}
                {membershipsQuery.isError && <p role="alert" className="text-red-600">{membershipsQuery.error.message}</p>}
                {!membershipsQuery.isPending
                    && !membershipsQuery.isError
                    && membershipsQuery.data?.results?.length === 0
                    && <p>No memberships match those filters.</p>}
                <div className="grid gap-3">
                    {membershipsQuery.data?.results?.map((membership) => (
                        <Card key={membership.id} className="m-0 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h3 className="text-slate-900 dark:text-slate-100">{membership.member_name}</h3>
                                <p>{membership.package.name} · {membership.start_date} to {membership.end_date}</p>
                                {membership.status === "frozen" && (
                                    <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
                                        Frozen since {new Date(membership.frozen_at).toLocaleDateString()} · {membership.days_remaining} days paused
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                                    membership.status === "active"
                                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                        : membership.status === "frozen"
                                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                }`}>
                                    {membership.status}
                                </span>
                                {membership.status === "active" && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={freezeMutation.isPending || unfreezeMutation.isPending}
                                        onClick={() => freezeMutation.mutate(membership.id)}
                                    >
                                        Freeze
                                    </Button>
                                )}
                                {membership.status === "frozen" && (
                                    <Button
                                        type="button"
                                        disabled={freezeMutation.isPending || unfreezeMutation.isPending}
                                        onClick={() => unfreezeMutation.mutate(membership.id)}
                                    >
                                        Unfreeze
                                    </Button>
                                )}
                            </div>
                        </Card>
                    ))}
                </div>
                <Pagination
                    page={membershipsQuery.data}
                    currentPage={membershipsPage}
                    onPageChange={setMembershipsPage}
                />
            </section>
        </main>
    );
}

export default StaffMembersPage;
