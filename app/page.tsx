'use client';
import Image from "next/image";
import ThemeSwitcher from "@/app/components/ThemeSwitcher";
import Button from "@/app/components/buttons/Button";
import Link from "next/link";

export default function Home() {
  return (
    <>
    <div className="flex h-screen justify-center items-center flex-col gap-6 px-4 text-center">
      <h1 className="text-4xl font-extrabold tracking-tight">Your Productivity Hub</h1>
      <p className="max-w-xl text-base md:text-lg text-muted">Lightweight, theme-aware task management. Switch themes, add tasks, stay focused.</p>
      <div className="flex items-center gap-3">
        <Link href="/ToDo_App">
          <Button className="btn-primary">Launch App</Button>
        </Link>
        <ThemeSwitcher />
      </div>
    </div>
    </>
  );
}
