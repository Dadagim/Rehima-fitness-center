import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Moon, Sun } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Card from "../../components/UI/Card";
import Input from "../../components/UI/Input";
import Button from "../../components/UI/Button";
import SocialLoginButtons from "../../components/auth/SocialLoginButtons.jsx";
import { AuthContext } from "../../AuthContext.jsx";
import { LoginSchema } from "../../features/FormSchemas.js";
import { api } from "../../api/client.js";
import { useTheme } from "../../useTheme.js";
import logo from "../../assets/logo.png";
import { useContext } from "react";

function getErrorMessage(error) {
    return error.response?.data?.detail
        || error.response?.data?.message
        || error.message
        || "Sign-in failed. Please try again.";
}

function AuthForm() {
    const { login, socialLogin } = useContext(AuthContext);
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(LoginSchema),
        defaultValues: { username: "", password: "" },
    });

    const passwordMutation = useMutation({
        mutationFn: login,
        onSuccess: async (user) => {
            if (user.must_change_password) {
                navigate("/change-password", { replace: true });
                return;
            }
            if (user.is_staff || user.is_superuser) {
                navigate("/dashboard");
                return;
            }
            const profileResponse = await api.get("/api/profile/");
            navigate(profileResponse.data.profile_complete ? "/member" : "/complete-profile");
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    });

    const socialMutation = useMutation({
        mutationFn: ({ provider, token }) => socialLogin(provider, token),
        onSuccess: (result) => {
            toast.success(result.is_new_member ? "Account created." : "Welcome back.");
            navigate(result.profile_complete ? "/member" : "/complete-profile");
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    });

    function handleGoogleToken(token) {
        socialMutation.mutate({ provider: "google", token });
    }

    function handleFacebookToken(token) {
        socialMutation.mutate({ provider: "facebook", token });
    }

    const isPending = passwordMutation.isPending || socialMutation.isPending;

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
                    <h1 className="text-2xl sm:text-3xl">Rehima Fitness Center Hawassa</h1>
                    <p className="mt-2">Your membership, all in one place.</p>
                </div>
                <h2 className="mb-4 text-center text-slate-900 dark:text-slate-100">Sign in</h2>
                <form className="grid gap-4" onSubmit={handleSubmit((data) => passwordMutation.mutate(data))}>
                    <Input
                        type="text"
                        placeholder="Enter your username"
                        label="Username"
                        autoComplete="username"
                        {...register("username")}
                        error={errors.username?.message}
                    />
                    <Input
                        type="password"
                        placeholder="Enter your password"
                        label="Password"
                        autoComplete="current-password"
                        {...register("password")}
                        error={errors.password?.message}
                    />
                    <Button className="w-full" type="submit" disabled={isPending}>
                        {passwordMutation.isPending ? "Signing in..." : "Sign in"}
                    </Button>
                </form>
                <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
                    <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                    OR CONTINUE WITH
                    <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                </div>
                <SocialLoginButtons
                    onGoogleToken={handleGoogleToken}
                    onFacebookToken={handleFacebookToken}
                    disabled={isPending}
                />
                <p className="mt-6 text-center text-sm">
                    New to Rehima?{" "}
                    <Link className="font-semibold text-orange-600 hover:text-orange-700 dark:text-orange-400" to="/register">
                        Create an account
                    </Link>
                </p>
            </Card>
        </main>
    );
}

export default AuthForm;
