"use client";

import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

// 1. Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 2. Define our Data Types
type FailureRecord = {
  id: string;
  email: string;
  amount: number;
  status: string;
  created_at: string;
};

type ConnectionStatus = "idle" | "checking" | "success" | "error";

export default function DashboardPage() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("idle");
  const [connectionMessage, setConnectionMessage] = useState<string>("");
  const [failures, setFailures] = useState<FailureRecord[]>([]);
  const [loadingFailures, setLoadingFailures] = useState(true);

  // 3. Function to load data from Supabase
  async function loadFailures() {
    setLoadingFailures(true);
    try {
      const { data, error } = await supabase
        .from("failures")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setFailures((data ?? []) as FailureRecord[]);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoadingFailures(false);
    }
  }

  // Load data automatically when the page opens
  useEffect(() => {
    loadFailures();
  }, []);

  // 4. Function to test the connection by inserting a row and randomly recovering some
  async function testConnection() {
    setConnectionStatus("checking");
    setConnectionMessage("");
    try {
      // Insert a new test row
      const { error: insertError } = await supabase
        .from("failures")
        .insert([
          {
            email: "test_user@example.com",
            amount: 49.99,
            status: "pending",
          },
        ]);

      if (insertError) throw insertError;

      // Randomly turn some 'pending' into 'recovered' (simulate success)
      // First, load all current pending rows
      const { data: pendingData, error: fetchError } = await supabase
        .from("failures")
        .select("*")
        .eq("status", "pending");

      if (fetchError) throw fetchError;

      // Decide how many to recover
      if (Array.isArray(pendingData) && pendingData.length > 0) {
        // Recover randomly 1 or up to 30% (rounded up)
        let numToRecover = Math.ceil(pendingData.length * 0.3) || 1;
        // Don't recover more than available
        numToRecover = Math.min(numToRecover, pendingData.length);

        // Randomly pick those IDs
        const shuffled = [...pendingData].sort(() => 0.5 - Math.random());
        const toRecover = shuffled.slice(0, numToRecover);

        if (toRecover.length > 0) {
          const recoverIds = toRecover.map(item => item.id);

          // Batch update those
          const { error: updateError } = await supabase
            .from("failures")
            .update({ status: "recovered" })
            .in("id", recoverIds);

          if (updateError) throw updateError;
        }
      }

      setConnectionStatus("success");
      setConnectionMessage("Success! Row added & some recoveries randomly triggered.");
      await loadFailures(); // Refresh the list
    } catch (err: any) {
      setConnectionStatus("error");
      setConnectionMessage(err.message || "Insert/update failed.");
      console.error("Insert Error:", err);
    }
  }

  // Calculate stats
  const totalLeakage = failures.reduce((sum, f) => sum + Number(f.amount), 0);

  const recoveredRevenue = failures
    .filter(f => f.status === "recovered")
    .reduce((sum, f) => sum + Number(f.amount), 0);

  const recoveryRate = failures.length > 0
    ? (failures.filter(f => f.status === "recovered").length / failures.length) * 100
    : 0;

  const pendingAmount = failures
    .filter(f => f.status === "pending")
    .reduce((sum, f) => sum + Number(f.amount), 0);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-bold">Recover Flow</h1>
          <p className="text-zinc-400">Payment Recovery Command Center</p>
        </header>

        {/* Connection Section */}
        <section className="mb-10 p-6 bg-zinc-900 border border-zinc-800 rounded-xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold">Database Connection</h2>
              <p className="text-sm text-zinc-400">{connectionMessage || "Click to verify your Supabase setup."}</p>
            </div>
            <button
              onClick={testConnection}
              disabled={connectionStatus === "checking"}
              className="bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-zinc-200 disabled:opacity-50"
            >
              {connectionStatus === "checking" ? "Testing..." : "Test Connection"}
            </button>
          </div>
        </section>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <StatCard
            label="Total Leakage"
            value={`$${totalLeakage.toFixed(2)}`}
            color="text-red-400"
          />
          <StatCard
            label="Revenue Recovered"
            value={`$${recoveredRevenue.toFixed(2)}`}
            color="text-emerald-400"
          />
          <StatCard
            label="Recovery Rate"
            value={`${recoveryRate.toFixed(1)}%`}
            color="text-zinc-100"
          />
          <StatCard
            label="At Risk"
            value={`$${pendingAmount.toFixed(2)}`}
            color="text-yellow-300"
          />
        </div>

        {/* Table Section */}
        <section className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-zinc-800/50 text-zinc-400 text-sm">
              <tr>
                <th className="p-4">Email</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {loadingFailures ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center">
                    Loading data...
                  </td>
                </tr>
              ) : failures.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-zinc-500">
                    No data found in Supabase.
                  </td>
                </tr>
              ) : (
                failures.map((f) => (
                  <tr key={f.id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="p-4">{f.email}</td>
                    <td className="p-4">${Number(f.amount).toFixed(2)}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-zinc-800 rounded text-xs uppercase">{f.status}</span>
                    </td>
                    <td className="p-4 text-zinc-500 text-sm">
                      {new Date(f.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string, value: string | number, color: string }) {
  return (
    <div className="p-6 bg-zinc-900 border border-zinc-800 rounded-xl">
      <p className="text-sm text-zinc-400 mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
    </div>
  );
}