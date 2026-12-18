'use client';

import { useState } from 'react';

type LeaveRecord = {
  name: string;
  alTaken: number;
  alAllowance: number;
  alRemaining: number;
  mcTaken: number;
  mcAllowance: number;
  mcRemaining: number;
  uplTaken: number;
  hospTaken: number;
  hospAllowance: number;
  hospRemaining: number;
  totalAbsences: number;
  phRemaining: number;
};

type LookupPayload =
  | { role: 'STAFF'; year: string; userEmail: string; mappedName: string; record: LeaveRecord | null }
  | { role: 'ADMIN'; year: string; userEmail: string; records: LeaveRecord[] };

export default function LeavePortalPage() {
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [payload, setPayload] = useState<LookupPayload | null>(null);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`/api/leave?q=${encodeURIComponent(query.trim())}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (!json.ok) {
        setPayload(null);
        setError(json.error || 'Rekod tidak ditemui.');
      } else {
        setPayload(json.data);
      }
    } catch {
      setError('Gagal menghubungi pelayan semakan cuti.');
    } finally {
      setLoading(false);
    }
  }

  const filteredRecords =
    payload?.role === 'ADMIN'
      ? payload.records.filter((r) => r.name.toLowerCase().includes(search.trim().toLowerCase()))
      : [];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-gradient-to-r from-blue-900 to-teal-700 text-white px-5 py-5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">Portal Semakan Baki Cuti</h1>
            <p className="text-xs text-white/90 mt-1">
              {payload ? `Semakan untuk: ${payload.userEmail}` : 'Akses mudah telefon & komputer'}
            </p>
          </div>
          {payload && (
            <span className="text-xs font-semibold bg-white/20 px-3 py-1.5 rounded-full">
              Tahun: {payload.year} · {payload.role === 'ADMIN' ? 'HR & Pengurusan' : 'Staf'}
            </span>
          )}
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <form
          onSubmit={handleLookup}
          className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap gap-3"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Masukkan emel berdaftar atau Kod / PIN"
            className="flex-1 min-w-[220px] rounded-xl border border-slate-300 px-4 py-2.5 text-sm"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-blue-900 text-white px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {loading ? 'Menyemak...' : 'Semak Baki'}
          </button>
        </form>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {payload?.role === 'STAFF' && payload.record && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h2 className="text-lg font-bold">Halo, {payload.record.name}</h2>
              <p className="text-xs text-slate-500">Ringkasan baki cuti tahun {payload.year}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card label="Baki AL" value={payload.record.alRemaining} sub={`Diambil ${payload.record.alTaken} / ${payload.record.alAllowance}`} />
              <Card label="Baki MC" value={payload.record.mcRemaining} sub={`Diambil ${payload.record.mcTaken} / ${payload.record.mcAllowance}`} />
              <Card label="UPL Diambil" value={payload.record.uplTaken} sub="Jumlah hari UPL" />
              <Card label="Baki Hosp" value={payload.record.hospRemaining} sub={`Diambil ${payload.record.hospTaken} / ${payload.record.hospAllowance}`} />
              <Card label="PH Replacement" value={payload.record.phRemaining} sub="Baki cuti ganti PH" />
            </div>
          </div>
        )}

        {payload?.role === 'ADMIN' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold">Rekod Keseluruhan ({filteredRecords.length})</h2>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama staf..."
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-600">
                    <th className="py-2.5 pr-3">Nama</th>
                    <th className="py-2.5 px-2 text-right">AL Bal</th>
                    <th className="py-2.5 px-2 text-right">MC Bal</th>
                    <th className="py-2.5 px-2 text-right">UPL</th>
                    <th className="py-2.5 px-2 text-right">Hosp Bal</th>
                    <th className="py-2.5 px-2 text-right">PH Bal</th>
                    <th className="py-2.5 pl-2 text-right">Absences</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((r) => (
                    <tr key={r.name} className="border-b border-slate-100">
                      <td className="py-2.5 pr-3 font-semibold">{r.name}</td>
                      <td className="py-2.5 px-2 text-right">{r.alRemaining}</td>
                      <td className="py-2.5 px-2 text-right">{r.mcRemaining}</td>
                      <td className="py-2.5 px-2 text-right">{r.uplTaken}</td>
                      <td className="py-2.5 px-2 text-right">{r.hospRemaining}</td>
                      <td className="py-2.5 px-2 text-right font-semibold">{r.phRemaining}</td>
                      <td className="py-2.5 pl-2 text-right">{r.totalAbsences}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function Card({ label, value, sub }: { label: string; value: number; sub: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
      <div className="text-xs font-semibold uppercase text-slate-500">{label}</div>
      <div className="text-2xl font-extrabold text-blue-900 mt-1">{value}</div>
      <div className="text-xs text-slate-500 mt-1">{sub}</div>
    </div>
  );
}
