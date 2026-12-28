import { useState } from "react";
import {
    ArrowRight,
    Check,
    Dumbbell,
    HeartPulse,
    Menu,
    ShieldCheck,
    UsersRound,
    X,
} from "lucide-react";
import { Link } from "react-router-dom";
import aboutImage from "../assets/landing/about.png";
import coachImage from "../assets/landing/choach2.png";
import logo from "../assets/logo.png";
import boxingVideo from "../assets/landing/rhema-boxing-mindset.mp4";
import gymVideo from "../assets/landing/rhema-gym-day.mp4";
import heroVideo from "../assets/landing/vid.mp4";

const trainingOptions = [
    {
        icon: Dumbbell,
        title: "Open gym",
        description: "Build a routine that fits your day with space to train at your own pace.",
        video: gymVideo,
    },
    {
        icon: HeartPulse,
        title: "Martial arts",
        description: "Explore kickboxing and martial arts while growing skill, focus, and confidence.",
        video: boxingVideo,
    },
    {
        icon: UsersRound,
        title: "A good community",
        description: "Find encouragement from coaches and members who want to see you keep going.",
        image: coachImage,
        imageAlt: "A coach ready to support members in their training",
    },
];

const memberBenefits = [
    "Keep your membership details close",
    "See your attendance and visit history",
    "Get a reminder when your membership is nearly up",
];

function LandingPage() {
    const [menuOpen, setMenuOpen] = useState(false);
    const closeMenu = () => setMenuOpen(false);

    return (
        <main className="min-h-screen bg-white text-slate-900">
            <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
                <div className="mx-auto flex min-h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <Link
                        aria-label="Rehima Fitness Center home"
                        className="flex min-w-0 items-center gap-3"
                        to="/"
                        onClick={closeMenu}
                    >
                        <span className="grid h-11 w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-slate-950 p-1">
                            <img className="h-full w-full object-contain" src={logo} alt="" />
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate text-sm font-bold tracking-tight text-slate-950 sm:text-base">
                                Rehima Fitness Center
                            </span>
                            <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                Hawassa · Ethiopia
                            </span>
                        </span>
                    </Link>

                    <button
                        aria-controls="landing-navigation"
                        aria-expanded={menuOpen}
                        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
                        className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
                        onClick={() => setMenuOpen((open) => !open)}
                        type="button"
                    >
                        {menuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>

                    <nav
                        aria-label="Main navigation"
                        className={`${menuOpen ? "flex" : "hidden"} absolute left-0 right-0 top-full flex-col gap-1 border-b border-slate-200 bg-white px-4 pb-4 pt-2 shadow-lg md:static md:flex md:flex-row md:items-center md:gap-7 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
                        id="landing-navigation"
                    >
                        <a className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-950 md:p-0 md:hover:bg-transparent" href="#training" onClick={closeMenu}>
                            Training
                        </a>
                        <a className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-950 md:p-0 md:hover:bg-transparent" href="#membership" onClick={closeMenu}>
                            Membership
                        </a>
                        <a className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-950 md:p-0 md:hover:bg-transparent" href="#about" onClick={closeMenu}>
                            About
                        </a>
                        <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3 md:mt-0 md:flex-row md:border-0 md:pt-0">
                            <Link
                                className="inline-flex min-h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                                to="/auth"
                                onClick={closeMenu}
                            >
                                Sign in
                            </Link>
                            <Link
                                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                                to="/register"
                                onClick={closeMenu}
                            >
                                Get started <ArrowRight size={16} />
                            </Link>
                        </div>
                    </nav>
                </div>
            </header>

            <section
                aria-labelledby="landing-title"
                className="relative isolate overflow-hidden bg-slate-950 text-white"
                id="home"
            >
                <div aria-hidden="true" className="absolute inset-0 -z-10">
                    <div className="absolute -right-36 -top-40 h-[28rem] w-[28rem] rounded-full bg-orange-500/20 blur-3xl" />
                    <div className="absolute -bottom-48 left-1/4 h-96 w-96 rounded-full bg-orange-700/15 blur-3xl" />
                    <div className="absolute inset-0 bg-[linear-gradient(115deg,#020617_0%,#0f172a_58%,#1e293b_100%)] opacity-90" />
                </div>

                <div className="mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-16">
                    <div className="relative z-10 max-w-2xl">
                        <p className="inline-flex items-center gap-2 rounded-full border border-orange-300/30 bg-orange-400/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.17em] text-orange-200">
                            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-orange-400" />
                            Your next chapter starts here
                        </p>
                        <h1
                            className="mt-6 max-w-2xl text-5xl font-black leading-[0.98] tracking-[-0.055em] text-white sm:text-6xl lg:text-7xl"
                            id="landing-title"
                        >
                            GET STRONGER.
                            <br />
                            <span className="text-orange-400">FEEL AT HOME.</span>
                        </h1>
                        <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                            A welcoming place to move, learn, and build confidence—one
                            session at a time. Show up as you are; we&apos;ll help you find
                            your pace.
                        </p>
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                            <Link
                                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 text-sm font-bold text-white shadow-lg shadow-orange-950/30 transition hover:-translate-y-0.5 hover:bg-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                                to="/register"
                            >
                                Create your account <ArrowRight size={18} />
                            </Link>
                            <a
                                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 px-6 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/5"
                                href="#training"
                            >
                                Explore training
                            </a>
                        </div>
                        <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/10 pt-5 text-sm text-slate-300">
                            <span className="inline-flex items-center gap-2">
                                <Check className="text-orange-400" size={16} /> Gym training
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <Check className="text-orange-400" size={16} /> Martial arts
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <Check className="text-orange-400" size={16} /> Supportive coaching
                            </span>
                        </div>
                    </div>

                    <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
                        <div aria-hidden="true" className="absolute -inset-3 rotate-2 rounded-[2rem] bg-orange-500/80" />
                        <div className="relative overflow-hidden rounded-[1.6rem] border border-white/15 bg-slate-100 shadow-2xl shadow-black/40">
                            <video
                                aria-hidden="true"
                                autoPlay
                                className="aspect-[4/3] w-full object-cover sm:aspect-[5/4]"
                                loop
                                muted
                                playsInline
                                poster={aboutImage}
                                preload="metadata"
                                src={heroVideo}
                            />
                            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent p-5 sm:p-7">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-300">
                                        Train at your pace
                                    </p>
                                    <p className="mt-1 text-xl font-bold text-white sm:text-2xl">
                                        Strong starts here.
                                    </p>
                                </div>
                                <span className="hidden rounded-full border border-white/30 bg-slate-950/40 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur sm:inline-flex">
                                    HAWASSA, ETHIOPIA
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section aria-labelledby="training-title" className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8" id="training">
                <div className="mx-auto max-w-7xl">
                    <div className="grid gap-5 md:grid-cols-[1fr_0.7fr] md:items-end">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">Move your way</p>
                            <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                                Find the training that feels like you.
                            </h2>
                        </div>
                        <p className="max-w-xl leading-7 text-slate-600">
                            Whether you&apos;re here to build strength, learn a new skill, or
                            simply feel better in your day, there&apos;s room to begin.
                        </p>
                    </div>

                    <div className="mt-9 grid gap-4 md:grid-cols-3">
                        {trainingOptions.map(({ icon: Icon, title, description, video, image, imageAlt }, index) => (
                            <article
                                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg hover:shadow-orange-950/5 sm:p-6"
                                key={title}
                            >
                                <div className="relative -mx-5 -mt-5 mb-5 aspect-[16/10] overflow-hidden bg-slate-200 sm:-mx-6 sm:-mt-6">
                                    {video ? (
                                        <video
                                            aria-hidden="true"
                                            autoPlay
                                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            loop
                                            muted
                                            playsInline
                                            poster={coachImage}
                                            preload="none"
                                            src={video}
                                        />
                                    ) : (
                                        <img
                                            alt={imageAlt}
                                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            loading="lazy"
                                            src={image}
                                        />
                                    )}
                                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
                                    <span className="absolute left-4 top-3 grid h-10 w-10 place-items-center rounded-xl bg-orange-500 text-white shadow-lg">
                                        <Icon size={20} />
                                    </span>
                                    <span className="absolute right-4 top-4 text-xs font-semibold tracking-widest text-white">0{index + 1}</span>
                                </div>
                                <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                                <p className="mt-2 leading-6 text-slate-600">{description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section aria-labelledby="membership-title" className="bg-slate-50 px-4 py-16 sm:px-6 sm:py-20 lg:px-8" id="membership">
                <div className="mx-auto grid max-w-7xl gap-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:p-14">
                    <div>
                        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-orange-100 text-orange-700">
                            <ShieldCheck size={26} />
                        </span>
                        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-orange-600">Your membership, made simple</p>
                        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl" id="membership-title">
                            Spend less time managing. More time moving.
                        </h2>
                        <p className="mt-4 leading-7 text-slate-600">
                            Your member profile brings your membership and gym visits
                            together, so the important details are easy to find.
                        </p>
                        <Link
                            className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
                            to="/register"
                        >
                            Join Rehima <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div className="rounded-2xl bg-slate-950 p-6 text-white sm:p-8">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-300">Member tools</p>
                        <ul className="mt-5 grid gap-4">
                            {memberBenefits.map((benefit) => (
                                <li className="flex items-start gap-3 text-sm leading-6 text-slate-200 sm:text-base" key={benefit}>
                                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-orange-500/20 text-orange-300">
                                        <Check size={13} strokeWidth={3} />
                                    </span>
                                    {benefit}
                                </li>
                            ))}
                        </ul>
                        <div className="mt-7 border-t border-white/10 pt-5 text-sm leading-6 text-slate-400">
                            No phone for check-in? Gym staff can look up your membership and help you get checked in.
                        </div>
                    </div>
                </div>
            </section>

            <section aria-labelledby="about-title" className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8" id="about">
                <div className="mx-auto grid max-w-7xl gap-8 overflow-hidden rounded-3xl bg-slate-950 text-white lg:grid-cols-2">
                    <div className="relative min-h-64 overflow-hidden sm:min-h-80">
                        <img
                            alt="Rehima members spending time together"
                            className="absolute inset-0 h-full w-full object-cover"
                            loading="lazy"
                            src={aboutImage}
                        />
                        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
                        <p className="absolute bottom-5 left-5 rounded-full border border-white/30 bg-slate-950/30 px-4 py-2 text-xs font-semibold uppercase tracking-[0.17em] text-white backdrop-blur">
                            Good people. Real progress.
                        </p>
                    </div>
                    <div className="flex flex-col items-start justify-center px-6 pb-8 sm:px-10 sm:pb-10 lg:px-12 lg:py-12">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">Start where you are</p>
                        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl" id="about-title">
                            Your first step can be a small one.
                        </h2>
                        <p className="mt-4 max-w-xl leading-7 text-slate-300">
                            Create your account, tell us about your goals, and our team will help you take it from there.
                        </p>
                        <Link
                            className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-orange-400"
                            to="/register"
                        >
                            Get started <ArrowRight size={18} />
                        </Link>
                    </div>
                </div>
            </section>

            <footer className="border-t border-slate-200 bg-white px-4 py-7 sm:px-6 lg:px-8">
                <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="font-semibold text-slate-900">Rehima Fitness Center</p>
                    <p className="text-sm text-slate-500">A stronger day starts with showing up. · Hawassa, Ethiopia</p>
                    <div className="flex items-center gap-4 text-sm font-medium">
                        <Link className="text-slate-600 transition hover:text-orange-700" to="/auth">Sign in</Link>
                        <Link className="text-orange-700 transition hover:text-orange-800" to="/register">Create account</Link>
                    </div>
                </div>
            </footer>
        </main>
    );
}

export default LandingPage;
