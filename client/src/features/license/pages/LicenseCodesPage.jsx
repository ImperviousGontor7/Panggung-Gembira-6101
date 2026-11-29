import { useState } from "react";
import { Navigate } from "react-router-dom";
import QRCode from "qrcode";

import { createLicenseCodes } from "../../../api/license.api.js";
import { useAuth } from "../../../context/useAuth.js";

const MAX_BATCH = 50;
const LICENSE_ADMIN_ROLES = new Set(["SUPER_ADMIN", "ADMIN"]);
const DEFAULT_PUBLIC_SITE_URL = "https://www.imperviousgontor7.my.id";

function getPublicSiteUrl() {
  const configuredUrl = import.meta.env.VITE_PUBLIC_SITE_URL;
  const baseUrl =
    typeof configuredUrl === "string" && configuredUrl.trim()
      ? configuredUrl.trim()
      : DEFAULT_PUBLIC_SITE_URL;

  return baseUrl.replace(/\/+$/, "");
}

function buildActivationUrl(code) {
  return `${getPublicSiteUrl()}/license/activate#code=${encodeURIComponent(code)}`;
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Kode lisensi gagal dibuat. Silakan coba kembali."
  );
}

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}

export default function LicenseCodesPage() {
  const { user, loading: authLoading } = useAuth();
  const [quantity, setQuantity] = useState("1");
  const [codes, setCodes] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  if (authLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm text-white/60">
        Memeriksa akses administrator…
      </div>
    );
  }

  if (!user || !LICENSE_ADMIN_ROLES.has(user.role)) {
    return <Navigate to="/" replace />;
  }

  async function handleGenerate(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setCopiedCodeId(null);

    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount < 1 || amount > MAX_BATCH) {
      setError(`Jumlah kode harus berupa bilangan bulat antara 1 dan ${MAX_BATCH}.`);
      return;
    }

    setGenerating(true);

    try {
      const result = await createLicenseCodes(amount);
      const generated = Array.isArray(result?.codes) ? result.codes : [];

      if (generated.length !== amount) {
        throw new Error(
          "Server tidak mengembalikan jumlah kode seperti yang diminta. Periksa hasil generator sebelum mencoba lagi.",
        );
      }

      // Keep the one-time plaintext codes in component memory immediately.
      // The backend stores only hashes, so these codes cannot be retrieved later.
      const initialItems = generated.map((item) => ({
        ...item,
        activationUrl: buildActivationUrl(item.code),
        qrDataUrl: null,
        qrSvg: null,
      }));
      setCodes(initialItems);

      try {
        const qrItems = await Promise.all(
          initialItems.map(async (item) => {
            const options = {
              errorCorrectionLevel: "M",
              margin: 2,
              width: 360,
              color: {
                dark: "#160e07",
                light: "#ffffff",
              },
            };

            const [qrDataUrl, qrSvg] = await Promise.all([
              QRCode.toDataURL(item.activationUrl, options),
              QRCode.toString(item.activationUrl, {
                ...options,
                type: "svg",
              }),
            ]);

            return { ...item, qrDataUrl, qrSvg };
          }),
        );

        setCodes(qrItems);
        setNotice(`${qrItems.length} kode lisensi berhasil dibuat. Simpan kode dan QR sebelum meninggalkan halaman.`);
      } catch (qrError) {
        setNotice(
          `Kode berhasil dibuat, tetapi pembuatan gambar QR mengalami kendala: ${qrError.message}. Kode asli tetap ditampilkan; jangan tutup atau muat ulang halaman sebelum menyimpannya.`,
        );
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setGenerating(false);
    }
  }

  async function handleCopy(item) {
    try {
      await navigator.clipboard.writeText(item.code);
      setCopiedCodeId(item.id);
    } catch {
      setError("Browser tidak mengizinkan akses clipboard. Silakan salin kode secara manual.");
    }
  }

  function handleDownloadPng(item) {
    if (!item.qrDataUrl) return;

    const anchor = document.createElement("a");
    anchor.href = item.qrDataUrl;
    anchor.download = `impervious-license-${item.id}.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  function handleDownloadSvg(item) {
    if (!item.qrSvg) return;

    downloadBlob(
      item.qrSvg,
      `impervious-license-${item.id}.svg`,
      "image/svg+xml;charset=utf-8",
    );
  }

  function handleClearResults() {
    setCodes([]);
    setError("");
    setNotice("Hasil kode yang ditampilkan telah dibersihkan dari halaman ini. Kode yang sudah dibuat tetap tercatat sebagai hash di database dan tidak dapat diambil kembali.");
  }

  return (
    <section className="space-y-7 text-white">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#c89b55]">
          License Management
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              License Code Generator
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/55">
              Buat kode lisensi permanen dan QR aktivasi untuk dibagikan kepada pemilik akun.
            </p>
          </div>
          {codes.length > 0 && (
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/10 print:hidden"
            >
              Print QR cards
            </button>
          )}
        </div>
      </header>

      <div className="rounded-2xl border border-amber-300/15 bg-amber-300/[0.06] p-4 text-sm leading-6 text-amber-100/85">
        <strong className="font-semibold text-amber-100">Penting:</strong> kode asli hanya ditampilkan pada saat pembuatan. Backend menyimpan hash kode, bukan teks aslinya. Salin atau unduh kode dan QR sekarang. Setelah halaman ditutup atau dimuat ulang, kode asli tidak dapat dipulihkan.
      </div>

      <form
        onSubmit={handleGenerate}
        className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
      >
        <div className="space-y-2">
          <label htmlFor="license-quantity" className="block text-sm font-medium text-white/80">
            Jumlah kode lisensi
          </label>
          <input
            id="license-quantity"
            name="quantity"
            type="number"
            min="1"
            max={MAX_BATCH}
            step="1"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            disabled={generating}
            className="min-h-12 w-full rounded-xl border border-white/10 bg-black/20 px-4 text-base text-white outline-none transition placeholder:text-white/30 focus:border-[#c89b55]/60"
          />
          <p className="text-xs text-white/40">Minimal 1 dan maksimal {MAX_BATCH} kode per permintaan.</p>
        </div>
        <button
          type="submit"
          disabled={generating}
          className="min-h-12 rounded-xl bg-[#c89b55] px-6 py-3 text-sm font-semibold text-[#160e07] transition hover:bg-[#d7ad70] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {generating ? "Membuat kode…" : "Generate License Codes"}
        </button>
      </form>

      {error && (
        <div role="alert" className="rounded-xl border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-sm leading-6 text-red-200">
          {error}
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3 text-sm leading-6 text-emerald-100">
          {notice}
        </div>
      )}

      {codes.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div>
              <h2 className="text-lg font-semibold">Kode yang baru dibuat</h2>
              <p className="mt-1 text-xs text-white/45">{codes.length} kode · hanya tersedia pada sesi halaman ini</p>
            </div>
            <button
              type="button"
              onClick={handleClearResults}
              className="rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-white/65 transition hover:bg-white/10"
            >
              Bersihkan tampilan
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 print:grid-cols-2">
            {codes.map((item, index) => (
              <article
                key={item.id}
                className="break-inside-avoid rounded-2xl border border-white/10 bg-[#1a120c] p-4 print:border-gray-300 print:bg-white print:text-black"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c89b55] print:text-gray-600">
                    License {String(index + 1).padStart(2, "0")}
                  </p>
                  <span className="text-[11px] text-white/35 print:text-gray-500">
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString("id-ID") : "Baru dibuat"}
                  </span>
                </div>

                <div className="mt-4 flex min-h-36 items-center justify-center rounded-xl bg-white p-3">
                  {item.qrDataUrl ? (
                    <img
                      src={item.qrDataUrl}
                      alt={`QR aktivasi lisensi ${index + 1}`}
                      className="h-32 w-32 object-contain sm:h-36 sm:w-36"
                    />
                  ) : (
                    <p className="text-center text-xs text-gray-500">QR belum tersedia</p>
                  )}
                </div>

                <p className="mt-4 break-all text-center font-mono text-sm font-semibold tracking-wide text-white print:text-black">
                  {item.code}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-white/75 transition hover:bg-white/10"
                  >
                    {copiedCodeId === item.id ? "Tersalin" : "Salin kode"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadPng(item)}
                    disabled={!item.qrDataUrl}
                    className="rounded-lg bg-[#c89b55] px-3 py-2 text-xs font-semibold text-[#160e07] transition hover:bg-[#d7ad70] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Download PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSvg(item)}
                    disabled={!item.qrSvg}
                    className="col-span-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-white/65 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Download SVG
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
