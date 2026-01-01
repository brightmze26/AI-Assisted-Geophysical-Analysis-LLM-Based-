"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API}/analyze`, {
        method: "POST",
        body: form,
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const data = await res.json();

      let interpretation = data.interpretation || "";
      interpretation = interpretation
        .replace(/\*\*(.*?)\*\*/g, "## $1")
        .replace(/- /g, "\n- ");

      setResult({ ...data, interpretation });
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat memproses file.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold tracking-tight">
            Upload Data Magnetik
          </h1>
          <p className="mt-4 text-slate-300">
            Unggah file CSV untuk dianalisis dan diinterpretasikan oleh AI
            geofisika.
          </p>
        </div>

        {/* Upload Card */}
        <div className="bg-slate-900/60 backdrop-blur rounded-2xl p-8 border border-slate-700 shadow-xl">
          <label className="block mb-4 text-sm font-medium text-slate-300">
            File CSV
          </label>

          <input
            type="file"
            accept=".csv"
            onChange={(e) =>
              setFile(e.target.files ? e.target.files[0] : null)
            }
            className="block w-full text-sm text-slate-300
              file:mr-4 file:rounded-lg file:border-0
              file:bg-slate-700 file:px-4 file:py-2
              file:text-white file:font-semibold
              hover:file:bg-slate-600"
          />

          {file && (
            <p className="mt-3 text-sm text-slate-400">
              File dipilih: <span className="text-slate-200">{file.name}</span>
            </p>
          )}

          <button
            onClick={send}
            disabled={!file || loading}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold shadow-lg shadow-blue-600/30 transition-all duration-300 hover:bg-blue-500 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
          >
            {loading ? "Memproses Data..." : "Proses dengan AI"}
            <span aria-hidden>🧠</span>
          </button>

          {error && (
            <div className="mt-4 text-red-400 font-semibold">
              {error}
            </div>
          )}
        </div>

        {/* Result Section */}
        {result && (
          <div className="mt-12 space-y-8">
            {/* Interpretation */}
            <div className="bg-slate-900/60 backdrop-blur rounded-2xl p-8 border border-slate-700">
              <h2 className="text-2xl font-bold mb-4">
                Interpretasi AI
              </h2>

              <div className="prose prose-invert max-w-none">
                <ReactMarkdown>{result.interpretation}</ReactMarkdown>
              </div>
            </div>

            {/* Technical Details */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-slate-900/60 rounded-xl p-6 border border-slate-700">
                <h3 className="font-bold mb-3">Kolom Terdeteksi</h3>
                <pre className="text-xs bg-slate-800 p-3 rounded overflow-auto">
                  {JSON.stringify(result.detected_columns, null, 2)}
                </pre>
              </div>

              <div className="bg-slate-900/60 rounded-xl p-6 border border-slate-700">
                <h3 className="font-bold mb-3">Statistik Umum</h3>
                <pre className="text-xs bg-slate-800 p-3 rounded overflow-auto">
                  {JSON.stringify(result.statistics, null, 2)}
                </pre>
              </div>

              <div className="bg-slate-900/60 rounded-xl p-6 border border-slate-700">
                <h3 className="font-bold mb-3">Ringkasan Anomali</h3>
                <pre className="text-xs bg-slate-800 p-3 rounded overflow-auto">
                  {JSON.stringify(result.summary, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
