import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { CheckCircle2, ScanLine, Search, UserRound, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../components/UI/Button.jsx";
import Card from "../../components/UI/Card.jsx";
import Input from "../../components/UI/Input.jsx";
import Modal from "../../components/UI/Modal.jsx";
import Pagination from "../../components/UI/Pagination.jsx";
import {
    checkInByMembershipId,
    getCheckInMembers,
    scanMembership,
} from "../../api/membershipApi.js";

function StaffCheckInPage() {
    const [qrToken, setQrToken] = useState("");
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraStarting, setCameraStarting] = useState(false);
    const [cameraError, setCameraError] = useState("");
    const [memberSearch, setMemberSearch] = useState("");
    const [debouncedMemberSearch, setDebouncedMemberSearch] = useState("");
    const [memberSearchPage, setMemberSearchPage] = useState(1);
    const [selectedMember, setSelectedMember] = useState(null);
    const [selectedMembershipId, setSelectedMembershipId] = useState("");
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const scannerControlsRef = useRef(null);
    const hasScannedRef = useRef(false);
    const queryClient = useQueryClient();

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedMemberSearch(memberSearch.trim());
        }, 250);
        return () => clearTimeout(timer);
    }, [memberSearch]);

    const memberSearchQuery = useQuery({
        queryKey: ["checkin-members", debouncedMemberSearch],
        queryFn: () => getCheckInMembers(debouncedMemberSearch, memberSearchPage),
        enabled: debouncedMemberSearch.length >= 2,
    });

    const checkInMutation = useMutation({
        mutationFn: (input) => typeof input === "number"
            ? checkInByMembershipId(input)
            : scanMembership(input),
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: ["staff-analytics"] });
            queryClient.invalidateQueries({ queryKey: ["checkin-members"] });
            toast[result.valid ? "success" : "error"](
                result.valid ? "Membership valid. Check-in recorded." : `Membership ${result.status}.`,
            );
        },
        onError: (error) => toast.error(
            error.response?.data?.status === "blocked"
                ? "Member access is blocked; check-in denied."
                : error.response?.data?.detail || "Could not check this membership.",
        ),
    });

    function stopCamera() {
        scannerControlsRef.current?.stop();
        scannerControlsRef.current = null;
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (videoRef.current) videoRef.current.srcObject = null;
        setCameraActive(false);
        setCameraStarting(false);
    }

    useEffect(() => () => {
        scannerControlsRef.current?.stop();
        streamRef.current?.getTracks().forEach((track) => track.stop());
    }, []);

    async function startCamera() {
        if (!navigator.mediaDevices?.getUserMedia || !videoRef.current) {
            setCameraError("Camera access is not available. Use a secure browser context (HTTPS or localhost) or enter the token manually.");
            return;
        }

        try {
            setCameraError("");
            setCameraStarting(true);
            hasScannedRef.current = false;
            const reader = new BrowserMultiFormatReader();
            const controls = await reader.decodeFromConstraints({
                audio: false,
                video: { facingMode: { ideal: "environment" } },
            }, videoRef.current, (result, error) => {
                if (result && !hasScannedRef.current) {
                    hasScannedRef.current = true;
                    const token = result.getText().trim();
                    setQrToken(token);
                    stopCamera();
                    checkInMutation.mutate(token);
                    return;
                }

                if (error && error.name !== "NotFoundException" && error.name !== "ChecksumException" && error.name !== "FormatException") {
                    setCameraError(error.message || "QR scanning failed. Enter the token manually.");
                }
            });
            scannerControlsRef.current = controls;
            streamRef.current = videoRef.current.srcObject;
            if (hasScannedRef.current) {
                stopCamera();
                return;
            }
            setCameraActive(true);
            setCameraStarting(false);
        } catch (error) {
            setCameraError(error.message || "Could not access the camera.");
            stopCamera();
        }
    }

    function handleSubmit(event) {
        event.preventDefault();
        checkInMutation.mutate(qrToken.trim());
    }

    function handleMemberCheckIn() {
        if (!selectedMembershipId) return;
        checkInMutation.mutate(Number(selectedMembershipId));
    }

    return (
        <main className="mx-auto w-full max-w-3xl">
            <header className="mb-6">
                <p className="font-medium uppercase tracking-wide text-orange-600 dark:text-orange-400">Staff workspace</p>
                <h1 className="mt-1 text-2xl sm:text-3xl">Membership check-in</h1>
                <p className="mt-2">Scan the member QR or enter its token to check validity and record attendance.</p>
            </header>
            <Card className="mb-5">
                <div className="mb-4 flex items-center gap-3">
                    <span className="rounded-xl bg-blue-100 p-3 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        <Search size={20} />
                    </span>
                    <div>
                        <h2 className="text-slate-900 dark:text-slate-100">Find a member without scanning</h2>
                        <p>Search by permanent member number, name, or phone. Confirm their photo and active membership.</p>
                    </div>
                </div>
                <Input
                    label="Search member"
                    type="search"
                    value={memberSearch}
                    onChange={(event) => {
                        setMemberSearch(event.target.value);
                        setMemberSearchPage(1);
                        setSelectedMember(null);
                        setSelectedMembershipId("");
                    }}
                    placeholder="Member number, full name, or phone"
                />
                {memberSearch.trim().length > 0 && memberSearch.trim().length < 2 && (
                    <p className="mt-2">Type at least 2 characters to search.</p>
                )}
                {memberSearchQuery.isFetching && <p className="mt-2">Searching members...</p>}
                {memberSearchQuery.isError && (
                    <p role="alert" className="mt-2 text-red-600 dark:text-red-400">
                        {memberSearchQuery.error.message}
                    </p>
                )}
                {debouncedMemberSearch.length >= 2
                    && !memberSearchQuery.isFetching
                    && !memberSearchQuery.isError
                    && memberSearchQuery.data?.results?.length === 0
                    && <p className="mt-2">No members with active memberships match.</p>}
                <div className="mt-3 grid gap-2">
                    {memberSearchQuery.data?.results?.map((member) => (
                        <button
                            type="button"
                            key={member.id}
                            onClick={() => {
                                setSelectedMember(member);
                                setSelectedMembershipId("");
                            }}
                            aria-pressed={selectedMember?.id === member.id}
                            className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                                selectedMember?.id === member.id
                                    ? "border-orange-500 bg-orange-50 dark:bg-orange-950/30"
                                    : "border-slate-200 hover:border-orange-300 dark:border-slate-700"
                            }`}
                        >
                            {member.profile_picture ? (
                                <img
                                    src={member.profile_picture}
                                    alt=""
                                    className="h-12 w-12 rounded-full object-cover"
                                />
                            ) : (
                                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800">
                                    <UserRound size={20} />
                                </span>
                            )}
                            <span className="min-w-0 flex-1">
                                <span className="block truncate font-semibold text-slate-900 dark:text-slate-100">{member.full_name}</span>
                                <span className="block text-xs">{member.member_number}{member.phone_number ? ` · ${member.phone_number}` : ""}</span>
                            </span>
                        </button>
                    ))}
                </div>
                <Pagination
                    page={memberSearchQuery.data}
                    currentPage={memberSearchPage}
                    onPageChange={setMemberSearchPage}
                />
                {selectedMember && (
                    <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                        <p className="font-medium text-slate-900 dark:text-slate-100">
                            Confirmed: {selectedMember.full_name} · {selectedMember.member_number}
                        </p>
                        <label className="grid gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                            Select active membership
                            <select
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                                value={selectedMembershipId}
                                onChange={(event) => setSelectedMembershipId(event.target.value)}
                                required
                            >
                                <option value="">Choose membership</option>
                                {selectedMember.active_memberships.map((membership) => (
                                    <option key={membership.id} value={membership.id}>
                                        {membership.package.name} · {membership.days_remaining} days left · ends {membership.end_date}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <Button
                            type="button"
                            disabled={checkInMutation.isPending || !selectedMembershipId}
                            onClick={handleMemberCheckIn}
                        >
                            {checkInMutation.isPending ? "Recording..." : "Confirm check-in"}
                        </Button>
                    </div>
                )}
            </Card>
            <Card className="m-0">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="rounded-xl bg-orange-100 p-3 text-orange-700 dark:bg-orange-950 dark:text-orange-300">
                            <ScanLine size={22} />
                        </span>
                        <div>
                            <h2 className="text-slate-900 dark:text-slate-100">Scan membership card</h2>
                            <p>Camera scan requires browser permission and HTTPS or localhost.</p>
                        </div>
                    </div>
                    {!cameraActive ? (
                        <Button type="button" variant="outline" onClick={startCamera} disabled={cameraStarting}>
                            {cameraStarting ? "Starting camera..." : "Open camera"}
                        </Button>
                    ) : (
                        <Button type="button" variant="outline" onClick={stopCamera}>
                            Stop camera
                        </Button>
                    )}
                </div>
                <video
                    ref={videoRef}
                    className={`${cameraActive ? "mb-4 aspect-video w-full rounded-xl bg-slate-950 object-cover" : "hidden"}`}
                    muted
                    playsInline
                />
                {cameraError && <p role="alert" className="mb-4 text-sm text-amber-700 dark:text-amber-300">{cameraError}</p>}
                <form className="flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={handleSubmit}>
                    <div className="min-w-0 flex-1">
                        <Input
                            label="QR token"
                            value={qrToken}
                            onChange={(event) => setQrToken(event.target.value)}
                            placeholder="Paste or scan the membership token"
                            required
                        />
                    </div>
                    <Button type="submit" disabled={checkInMutation.isPending || !qrToken.trim()}>
                        {checkInMutation.isPending ? "Checking..." : "Check membership"}
                    </Button>
                </form>
            </Card>
            <Modal
                open={Boolean(checkInMutation.data)}
                onClose={() => checkInMutation.reset()}
                title={checkInMutation.data?.valid ? "Check-in successful" : "Membership check"}
                className="max-w-lg"
            >
                {checkInMutation.data && (
                    <div className="grid gap-5">
                        <div className="flex items-center gap-4">
                            {checkInMutation.data.profile_picture ? (
                                <img
                                    src={checkInMutation.data.profile_picture}
                                    alt={`${checkInMutation.data.member_name}'s profile`}
                                    className="h-20 w-20 rounded-2xl object-cover"
                                />
                            ) : (
                                <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800">
                                    <UserRound size={32} />
                                </span>
                            )}
                            <div className="min-w-0">
                                <div className={`mb-1 flex items-center gap-2 font-semibold ${
                                    checkInMutation.data.valid
                                        ? "text-emerald-700 dark:text-emerald-300"
                                        : "text-red-700 dark:text-red-300"
                                }`}>
                                    {checkInMutation.data.valid ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                                    {checkInMutation.data.valid
                                        ? "Attendance recorded"
                                        : `Membership ${checkInMutation.data.status}`}
                                </div>
                                <h3 className="break-words text-xl text-slate-900 dark:text-slate-100">
                                    {checkInMutation.data.member_name}
                                </h3>
                                <p className="mt-1">{checkInMutation.data.member_number}</p>
                                {checkInMutation.data.phone_number && <p>{checkInMutation.data.phone_number}</p>}
                            </div>
                        </div>
                        <div className="grid gap-2 rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                            <p>Membership status: <span className="font-medium">{checkInMutation.data.membership_status || checkInMutation.data.status}</span></p>
                            <p>Expires: <span className="font-medium">{checkInMutation.data.end_date}</span></p>
                            <p>Days remaining: <span className="font-medium">{checkInMutation.data.days_remaining}</span></p>
                        </div>
                        <div className="flex justify-end">
                            <Button type="button" onClick={() => checkInMutation.reset()}>Close</Button>
                        </div>
                    </div>
                )}
            </Modal>
        </main>
    );
}

export default StaffCheckInPage;
