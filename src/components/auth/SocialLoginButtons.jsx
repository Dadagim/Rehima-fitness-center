import { useEffect, useRef, useState } from "react";

function loadScript(id, src) {
    return new Promise((resolve, reject) => {
        let script = document.getElementById(id);
        if (script?.dataset.loaded === "true") {
            resolve();
            return;
        }

        if (!script) {
            script = document.createElement("script");
            script.id = id;
            script.src = src;
            script.async = true;
            script.defer = true;
        }

        script.addEventListener("load", () => {
            script.dataset.loaded = "true";
            resolve();
        }, { once: true });
        script.addEventListener("error", () => {
            reject(new Error("Could not load the social sign-in provider."));
        }, { once: true });

        if (!script.isConnected) document.head.appendChild(script);
    });
}

function SocialLoginButtons({ onGoogleToken, onFacebookToken, disabled }) {
    const googleButtonRef = useRef(null);
    const callbacksRef = useRef({ onGoogleToken, onFacebookToken });
    const [googleError, setGoogleError] = useState("");
    const [facebookReady, setFacebookReady] = useState(false);
    const [facebookError, setFacebookError] = useState("");
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const facebookAppId = import.meta.env.VITE_FACEBOOK_APP_ID;

    useEffect(() => {
        callbacksRef.current = { onGoogleToken, onFacebookToken };
    }, [onGoogleToken, onFacebookToken]);

    useEffect(() => {
        if (!googleClientId) return undefined;
        let active = true;

        loadScript(
            "google-identity-services",
            "https://accounts.google.com/gsi/client",
        )
            .then(() => {
                if (!active || !window.google?.accounts?.id || !googleButtonRef.current) {
                    return;
                }
                window.google.accounts.id.initialize({
                    client_id: googleClientId,
                    callback: (response) => {
                        if (response.credential) {
                            callbacksRef.current.onGoogleToken(response.credential);
                        }
                    },
                });
                googleButtonRef.current.replaceChildren();
                window.google.accounts.id.renderButton(googleButtonRef.current, {
                    theme: document.documentElement.classList.contains("dark")
                        ? "filled_black"
                        : "outline",
                    size: "large",
                    shape: "pill",
                    width: 280,
                    text: "continue_with",
                });
            })
            .catch((error) => {
                if (active) setGoogleError(error.message);
            });

        return () => {
            active = false;
        };
    }, [googleClientId]);

    useEffect(() => {
        if (!facebookAppId) return undefined;
        let active = true;

        const initializeFacebook = () => {
            if (!active || !window.FB) return;
            window.FB.init({
                appId: facebookAppId,
                cookie: false,
                xfbml: false,
                version: "v23.0",
            });
            setFacebookReady(true);
        };

        if (window.FB) {
            initializeFacebook();
        } else {
            window.fbAsyncInit = initializeFacebook;
            loadScript(
                "facebook-javascript-sdk",
                "https://connect.facebook.net/en_US/sdk.js",
            ).catch((error) => {
                if (active) setFacebookError(error.message);
            });
        }

        return () => {
            active = false;
        };
    }, [facebookAppId]);

    function loginWithFacebook() {
        if (!window.FB) return;
        window.FB.login((response) => {
            const token = response.authResponse?.accessToken;
            if (token) {
                callbacksRef.current.onFacebookToken(token);
            } else {
                setFacebookError("Facebook sign-in was cancelled or not authorized.");
            }
        }, { scope: "public_profile,email" });
    }

    return (
        <div className="mt-5 grid justify-items-center gap-3">
            {googleClientId ? (
                <>
                    <div ref={googleButtonRef} className={disabled ? "pointer-events-none opacity-60" : ""} />
                    {googleError && <p role="alert" className="text-sm text-red-600">{googleError}</p>}
                </>
            ) : (
                <p className="text-center text-xs">
                    Google sign-in needs <code>VITE_GOOGLE_CLIENT_ID</code> configured.
                </p>
            )}

            {facebookAppId ? (
                <button
                    type="button"
                    disabled={disabled || !facebookReady}
                    onClick={loginWithFacebook}
                    className="w-[min(100%,17.5rem)] rounded-full bg-[#1877f2] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#166fe5] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {facebookReady ? "Continue with Facebook" : "Loading Facebook..."}
                </button>
            ) : (
                <p className="text-center text-xs">
                    Facebook sign-in needs <code>VITE_FACEBOOK_APP_ID</code> configured.
                </p>
            )}
            {facebookError && <p role="alert" className="text-sm text-red-600">{facebookError}</p>}
        </div>
    );
}

export default SocialLoginButtons;
