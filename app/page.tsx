"use client";

import { useState } from "react";
import { supabase } from "@/src/lib/supabaseClient";

type ConnectionStatus = "idle" | "checking" | "success" | "error";

export default function DashboardPage() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("idle");
  const [connectionMessage, setConnectionMessage] = useState<string>("");

  async function testConnection() {
    setConnectionStatus("checking");
    setConnectionMessage("");
    try {
      const { error } = await supabase.auth.getSession();
      if (error) throw error;
      setConnectionStatus("success");
      setConnectionMessage("Connected to Supabase successfully.");
    } catch (err) {
      setConnectionStatus("error");
      setConnectionMessage(err instanceof Error ? err.message : "Connection failed.");
    }
  }

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <h1 className="text-xl font-semibold tracking-tight">Recover Flow</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Payment failed recovery dashboard
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Supabase connection test */}
        <section className="mb-10">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">
            Supabase
          </h2>
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
                  Connection status
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  Verify your project is connected to Supabase.
                </p>
                {connectionMessage && (
                  <p
                    className={`mt-2 text-sm ${
                      connectionStatus === "success"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {connectionMessage}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={testConnection}
                disabled={connectionStatus === "checking"}
                className="shrink-0 inline-flex items-center justify-center rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2.5 text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 disabled:pointer-events-none transition-colors"
              >
                {connectionStatus === "checking" ? "Checking…" : "Test connection"}
              </button>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="mb-10">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">
            Overview
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Failed payments"
              value="—"
              sub="This period"
            />
            <StatCard
              label="Recovered"
              value="—"
              sub="Successfully retried"
            />
            <StatCard
              label="Recovery rate"
              value="—"
              sub="Percentage"
            />
            <StatCard
              label="Pending"
              value="—"
              sub="Awaiting retry"
            />
          </div>
        </section>

        {/* Placeholder table / activity */}
        <section>
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">
            Recent activity
          </h2>
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm">
            <div className="px-5 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
              Add a table in Supabase to see failed payments and recovery events here.
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-sm">
      <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-zinc-400 dark:text-zinc-500">{sub}</p>
    </div>
  );
}
