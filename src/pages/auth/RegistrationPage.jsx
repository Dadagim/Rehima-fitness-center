import { useContext } from "react";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import toast from "react-hot-toast";
import { AuthContext } from "../../AuthContext.jsx";
import Button from "../../components/UI/Button.jsx";
import Card from "../../components/UI/Card.jsx";
import Input from "../../components/UI/Input.jsx";
import { RegistrationSchema } from "../../features/FormSchemas.js";
import { useTheme } from "../../useTheme.js";
import logo from "../../assets/logo.png";

function getErrorMessage(error) {
    const responseData = error.response?.data;
    const fieldMessage = responseData && typeof responseData === "object"
        ? Object.values(responseData).flat().find((value) => typeof value === "string")
        : undefined;

    return responseData?.detail
        || responseData?.message
        || fieldMessage
        || error.message
        || "Registration failed. Please try again.";
}

function RegistrationPage() {
    const { register: createAccount } = useContext(AuthContext);
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(RegistrationSchema),
        defaultValues: {
            username: "",
            email: "",
            password: "",
            password_confirm: "",
        },
    });

    const registrationMutation = useMutation({
        mutationFn: createAccount,
        onSuccess: () => {
            toast.success("Account created. Complete your member profile next.");
            navigate("/complete-profile", { replace: true });
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    });

    return (
        <main className="relative flex min-h-screen items-center justify-center bg-slate-100 p-4 dark:bg-slate-950">
            <button
                type="button"
                className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                <span className="hidden sm:inline">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
            </button>
            <Card className="w-full max-w-lg p-6 shadow-xl sm:p-8">
                <div className="mb-6 text-center">
                    <img className="mx-auto mb-4 h-20 w-20 object-contain" src={logo} alt="Rehima Fitness Center logo" />
                    <h1 className="text-2xl sm:text-3xl">Create your account</h1>
                    <p className="mt-2">Register first, then complete your member profile.</p>
                </div>
                <form
                    className="grid gap-4"
                    onSubmit={handleSubmit((data) => registrationMutation.mutate(data))}
                >
                    <Input
                        label="Username"
                        placeholder="Choose a username"
                        autoComplete="username"
                        {...register("username")}
                        error={errors.username?.message}
                    />
                    <Input
                        label="Email"
                        type="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        {...register("email")}
                        error={errors.email?.message}
                    />
                    <Input
                        label="Password"
                        type="password"
                        autoComplete="new-password"
                        {...register("password")}
                        error={errors.password?.message}
                    />
                    <Input
                        label="Confirm password"
                        type="password"
                        autoComplete="new-password"
                        {...register("password_confirm")}
                        error={errors.password_confirm?.message}
                    />
                    <Button className="mt-2 w-full" type="submit" disabled={registrationMutation.isPending}>
                        {registrationMutation.isPending ? "Creating account..." : "Create account"}
                    </Button>
                </form>
                <p className="mt-6 text-center text-sm">
                    Already have an account?{" "}
                    <Link className="font-semibold text-orange-600 hover:text-orange-700 dark:text-orange-400" to="/auth">
                        Sign in
                    </Link>
                </p>
            </Card>
        </main>
    );
}

export default RegistrationPage;
