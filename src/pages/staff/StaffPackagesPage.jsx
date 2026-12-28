import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../components/UI/Button.jsx";
import Card from "../../components/UI/Card.jsx";
import Input from "../../components/UI/Input.jsx";
import Modal from "../../components/UI/Modal.jsx";
import { createMembershipPackage, getMembershipPackages } from "../../api/membershipApi.js";

const initialPackage = { name: "", description: "", duration_days: "", price: "" };

function StaffPackagesPage() {
    const [form, setForm] = useState(initialPackage);
    const [packageModalOpen, setPackageModalOpen] = useState(false);
    const queryClient = useQueryClient();
    const packagesQuery = useQuery({
        queryKey: ["membership-packages"],
        queryFn: getMembershipPackages,
    });
    const createMutation = useMutation({
        mutationFn: createMembershipPackage,
        onSuccess: () => {
            toast.success("Package created.");
            setForm(initialPackage);
            setPackageModalOpen(false);
            queryClient.invalidateQueries({ queryKey: ["membership-packages"] });
        },
        onError: (error) => {
            const detail = error.response?.data;
            toast.error(typeof detail === "string" ? detail : JSON.stringify(detail || error.message));
        },
    });

    function updateField(event) {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        createMutation.mutate({
            ...form,
            duration_days: Number(form.duration_days),
            price: Number(form.price).toFixed(2),
        });
    }

    return (
        <main className="mx-auto w-full max-w-5xl">
            <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="font-medium uppercase tracking-wide text-orange-600 dark:text-orange-400">Staff workspace</p>
                    <h1 className="mt-1 text-2xl sm:text-3xl">Membership packages</h1>
                    <p className="mt-2">Set the price and duration staff can assign to members.</p>
                </div>
                <Button type="button" onClick={() => setPackageModalOpen(true)}>
                    <Plus size={18} />
                    Create package
                </Button>
            </header>

            <Modal
                open={packageModalOpen}
                onClose={() => setPackageModalOpen(false)}
                title="Create a package"
            >
                <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
                    <Input label="Package name" name="name" value={form.name} onChange={updateField} required />
                    <Input label="Duration in days" name="duration_days" type="number" min="1" max="3650" value={form.duration_days} onChange={updateField} required />
                    <Input label="Price" name="price" type="number" min="0" step="0.01" value={form.price} onChange={updateField} required />
                    <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 sm:col-span-2">
                        Description
                        <textarea
                            className="min-h-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                            name="description"
                            value={form.description}
                            onChange={updateField}
                        />
                    </label>
                    <div className="flex flex-col-reverse justify-end gap-2 sm:col-span-2 sm:flex-row">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={createMutation.isPending}
                            onClick={() => setPackageModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={createMutation.isPending}>
                            {createMutation.isPending ? "Creating..." : "Create package"}
                        </Button>
                    </div>
                </form>
            </Modal>

            <section className="mt-6">
                <h2 className="mb-3 text-slate-900 dark:text-slate-100">Available packages</h2>
                {packagesQuery.isPending && <p>Loading packages...</p>}
                {packagesQuery.isError && <p role="alert" className="text-red-600">{packagesQuery.error.message}</p>}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {packagesQuery.data?.map((membershipPackage) => (
                        <Card key={membershipPackage.id} className="m-0">
                            <p className="text-xs font-semibold uppercase tracking-wide text-orange-600 dark:text-orange-400">
                                {membershipPackage.duration_days} days
                            </p>
                            <h3 className="mt-2 text-lg text-slate-900 dark:text-slate-100">{membershipPackage.name}</h3>
                            <p className="mt-2 min-h-10">{membershipPackage.description || "No description provided."}</p>
                            <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{membershipPackage.price}</p>
                            <p className="mt-1">{membershipPackage.is_active ? "Active" : "Inactive"}</p>
                        </Card>
                    ))}
                </div>
            </section>
        </main>
    );
}

export default StaffPackagesPage;
