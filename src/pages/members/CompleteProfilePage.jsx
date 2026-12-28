import { useContext, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { AuthContext } from "../../AuthContext.jsx";
import Button from "../../components/UI/Button.jsx";
import Card from "../../components/UI/Card.jsx";
import Input from "../../components/UI/Input.jsx";
import { getProfile, updateProfile } from "../../api/membershipApi.js";

const initialForm = {
    full_name: "",
    phone_number: "",
    email: "",
    height_cm: "",
    weight_kg: "",
    weekly_visit_goal: "",
    telegram_username: "",
};

function CompleteProfilePage() {
    const [form, setForm] = useState(initialForm);
    const [picture, setPicture] = useState(null);
    const [picturePreview, setPicturePreview] = useState("");
    const { user, updateUser } = useContext(AuthContext);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const profileQuery = useQuery({
        queryKey: ["profile"],
        queryFn: getProfile,
    });

    useEffect(() => {
        if (!profileQuery.data) return;
        setForm({
            full_name: profileQuery.data.full_name || "",
            phone_number: profileQuery.data.phone_number || "",
            email: profileQuery.data.email || "",
            height_cm: "",
            weight_kg: "",
            weekly_visit_goal: profileQuery.data.weekly_visit_goal || "",
            telegram_username: profileQuery.data.telegram_username || "",
        });
    }, [profileQuery.data]);

    useEffect(() => {
        if (!picture) {
            setPicturePreview("");
            return undefined;
        }
        const previewUrl = URL.createObjectURL(picture);
        setPicturePreview(previewUrl);
        return () => URL.revokeObjectURL(previewUrl);
    }, [picture]);

    const saveMutation = useMutation({
        mutationFn: updateProfile,
        onSuccess: (profile) => {
            queryClient.setQueryData(["profile"], profile);
            updateUser({
                profile_complete: profile.profile_complete,
                email: profile.email,
            });
            toast.success("Profile saved.");
            navigate("/member");
        },
        onError: (error) => {
            const detail = error.response?.data?.detail
                || error.response?.data?.email?.[0]
                || error.response?.data?.non_field_errors?.[0];
            toast.error(detail || "Could not save your profile.");
        },
    });
    const calculatedBmi = form.height_cm && form.weight_kg
        ? (
            Number(form.weight_kg)
            / ((Number(form.height_cm) / 100) ** 2)
        ).toFixed(2)
        : "";
    const profileComplete = Boolean(profileQuery.data?.profile_complete);

    function updateField(event) {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        const profileData = new FormData();
        const editableFields = profileComplete
            ? ["email", "phone_number", "height_cm", "weight_kg"]
            : Object.keys(form);
        editableFields.forEach((key) => {
            const value = form[key];
            if (value !== "" || key === "email") profileData.append(key, value);
        });
        if (!profileComplete && picture) profileData.append("profile_picture", picture);
        saveMutation.mutate(profileData);
    }

    return (
        <main className="mx-auto w-full max-w-3xl">
            <header className="mb-6">
                <p className="font-medium uppercase tracking-wide text-orange-600 dark:text-orange-400">
                    {profileComplete ? "Member profile" : "Member setup"}
                </p>
                <h1 className="mt-1 text-2xl sm:text-3xl">
                    {profileComplete ? "Update your contact details" : "Complete your profile"}
                </h1>
                <p className="mt-2">
                    {profileComplete
                        ? "You can update your phone, email, and BMI. Your name and profile picture cannot be changed."
                        : "Your staff will use these details to create your membership."}
                </p>
            </header>
            {profileQuery.isError && (
                <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-red-700 dark:bg-red-950 dark:text-red-200">
                    {profileQuery.error.message}
                </p>
            )}
            <Card className="m-0">
                <form className="grid gap-5" onSubmit={handleSubmit}>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {!profileComplete && (
                            <Input
                                label="Full name"
                                name="full_name"
                                value={form.full_name}
                                onChange={updateField}
                                autoComplete="name"
                                required
                            />
                        )}
                        <Input
                            label="Email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={updateField}
                            autoComplete="email"
                        />
                        <Input
                            label="Phone number"
                            name="phone_number"
                            type="tel"
                            value={form.phone_number}
                            onChange={updateField}
                            autoComplete="tel"
                            required
                        />
                        <Input
                            label="Height in cm (optional)"
                            name="height_cm"
                            type="number"
                            min="50"
                            max="250"
                            step="0.1"
                            value={form.height_cm}
                            onChange={updateField}
                        />
                        <Input
                            label="Weight in kg (optional)"
                            name="weight_kg"
                            type="number"
                            min="20"
                            max="350"
                            step="0.1"
                            value={form.weight_kg}
                            onChange={updateField}
                        />
                        {!profileComplete && (
                            <>
                                <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Planned visits per week
                                    <select
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                                        name="weekly_visit_goal"
                                        value={form.weekly_visit_goal}
                                        onChange={updateField}
                                        required
                                    >
                                        <option value="">Select days per week</option>
                                        {[1, 2, 3, 4, 5, 6, 7].map((days) => (
                                            <option key={days} value={days}>{days} {days === 1 ? "day" : "days"}</option>
                                        ))}
                                    </select>
                                </label>
                                <Input
                                    label="Telegram username (optional)"
                                    name="telegram_username"
                                    placeholder="@username"
                                    value={form.telegram_username}
                                    onChange={updateField}
                                />
                                <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Profile picture (optional)
                                    <input
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:font-medium file:text-orange-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:file:bg-slate-800 dark:file:text-orange-300"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={(event) => setPicture(event.target.files?.[0] || null)}
                                    />
                                </label>
                            </>
                        )}
                    </div>
                    <p aria-live="polite">
                        {calculatedBmi
                            ? `Calculated BMI: ${calculatedBmi} (height and weight are not saved).`
                            : profileQuery.data?.bmi
                                ? `Saved BMI: ${profileQuery.data.bmi}. Enter height and weight to update it.`
                                : "BMI is optional. Enter both height and weight to calculate it; those measurements will not be saved."}
                    </p>
                    {(picturePreview || profileQuery.data?.profile_picture) && (
                        <img
                            className="h-24 w-24 rounded-full border border-slate-200 object-cover dark:border-slate-700"
                            src={picturePreview || profileQuery.data.profile_picture}
                            alt="Profile preview"
                        />
                    )}
                    <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                        <p>
                            {profileComplete
                                ? "Full name, profile picture, and weekly goal are fixed after profile setup."
                                : "Body measurements and Telegram username are optional."}
                        </p>
                        <Button type="submit" disabled={saveMutation.isPending || profileQuery.isPending}>
                            {saveMutation.isPending ? "Saving..." : profileComplete ? "Save changes" : "Save and continue"}
                        </Button>
                    </div>
                    {user?.email && <p className="text-xs">Signed in as {user.email}</p>}
                </form>
            </Card>
        </main>
    );
}

export default CompleteProfilePage;
