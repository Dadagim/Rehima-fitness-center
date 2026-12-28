import { useContext, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { AuthContext } from "../../AuthContext.jsx";
import Button from "../../components/UI/Button.jsx";
import Card from "../../components/UI/Card.jsx";
import Input from "../../components/UI/Input.jsx";

function getErrorMessage(error) {
    const data = error.response?.data;
    if (typeof data?.detail === "string") return data.detail;
    if (typeof data === "object" && data) {
        const message = Object.values(data)
            .flat()
            .find((value) => typeof value === "string");
        if (message) return message;
    }
    return error.message || "Could not change your password.";
}

function ChangePasswordPage() {
    const { user, changePassword } = useContext(AuthContext);
    const navigate = useNavigate();
    const [form, setForm] = useState({
        current_password: "",
        new_password: "",
        new_password_confirm: "",
    });

    const mutation = useMutation({
        mutationFn: changePassword,
        onSuccess: (updatedUser) => {
            toast.success("Password changed.");
            navigate(
                updatedUser.is_staff || updatedUser.is_superuser
                    ? "/"
                    : updatedUser.profile_complete ? "/member" : "/complete-profile",
                { replace: true },
            );
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    });

    function updateField(event) {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (form.new_password !== form.new_password_confirm) {
            toast.error("New passwords do not match.");
            return;
        }
        mutation.mutate(form);
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4 dark:bg-slate-950">
            <Card className="m-0 w-full max-w-lg p-6 sm:p-8">
                <p className="font-medium uppercase tracking-wide text-orange-600 dark:text-orange-400">
                    First sign-in
                </p>
                <h1 className="mt-1 text-2xl">Set a new password</h1>
                <p className="mt-2">
                    {user?.username ? `Welcome, ${user.username}. ` : ""}
                    Change the temporary password before continuing.
                </p>
                <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
                    <Input
                        label="Temporary password"
                        type="password"
                        name="current_password"
                        autoComplete="current-password"
                        value={form.current_password}
                        onChange={updateField}
                        required
                    />
                    <Input
                        label="New password"
                        type="password"
                        name="new_password"
                        autoComplete="new-password"
                        value={form.new_password}
                        onChange={updateField}
                        required
                    />
                    <Input
                        label="Confirm new password"
                        type="password"
                        name="new_password_confirm"
                        autoComplete="new-password"
                        value={form.new_password_confirm}
                        onChange={updateField}
                        required
                    />
                    <Button type="submit" disabled={mutation.isPending}>
                        {mutation.isPending ? "Updating..." : "Change password"}
                    </Button>
                </form>
            </Card>
        </main>
    );
}

export default ChangePasswordPage;
