import { useState } from "react";
import { Navigate } from "react-router-dom";
import QRCode from "qrcode";

import { createLicenseCodes } from "../../../api/license.api.js";
import { useAuth } from "../../../context/useAuth.js";

const MAX_BATCH = 500;
const DEFAULT_BATCH = 500;
const QR_BATCH_SIZE = 10;

const QR_OPTIONS = {
  errorCorrectionLevel: "M",
  margin: 2,
  width: 360,
  color: {
    dark: "#160e07",
    light: "#ffffff",
  },
};
const LICENSE_ADMIN_ROLES = new Set(["ADMIN"]);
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

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1000);
}

export default function LicenseCodesPage() {
  const { user, loading: authLoading } = useAuth();
  const [quantity, setQuantity] = useState(String(DEFAULT_BATCH));
  const [codes, setCodes] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copiedCodeId, setCopiedCodeId] = useState(null);
  const [qrProgress, setQrProgress] = useState(0);
  const [qrTotal, setQrTotal] = useState(0);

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

  const areAllQrsReady =
    codes.length > 0 &&
    codes.every((item) => Boolean(item.qrDataUrl));

  async function handleGenerate(event) {
    event.preventDefault();

    setError("");
    setNotice("");
    setCopiedCodeId(null);
    setQrProgress(0);
    setQrTotal(0);

    const amount = Number(quantity);

    if (
      !Number.isInteger(amount) ||
      amount < 1 ||
      amount > MAX_BATCH
    ) {
      setError(
        `Jumlah kode harus berupa bilangan bulat antara 1 dan ${MAX_BATCH}.`,
      );
      return;
    }

    setGenerating(true);

    try {
      // ----------------------------------------------
      // REQUEST LICENSE CODES
      // ----------------------------------------------

      const result = await createLicenseCodes(amount);
      const generated = Array.isArray(result?.codes) ? result.codes : [];

      if (generated.length !== amount) {
        throw new Error(
          "Server tidak mengembalikan jumlah kode seperti yang diminta.",
        );
      }

      // Keep the one-time plaintext codes in component memory immediately.
      // The backend stores only hashes, so these codes cannot be retrieved later.
      const initialItems = generated.map((item) => ({
        ...item,
        activationUrl: buildActivationUrl(item.code),
        qrDataUrl: null,
      }));

      setCodes(initialItems);
      setQrTotal(amount);

      const qrItems = [...initialItems];
      let completed = 0;

      // ----------------------------------------------
      // BATCH QR GENERATION
      // ----------------------------------------------

      try {
        for (
          let start = 0;
          start < initialItems.length;
          start += QR_BATCH_SIZE
        ) {
          const batch = initialItems.slice(
            start,
            start + QR_BATCH_SIZE,
          );

          const batchResults = await Promise.all(
            batch.map((item) =>
              QRCode.toDataURL(
                item.activationUrl,
                QR_OPTIONS,
              ),
            ),
          );

          batchResults.forEach((qrDataUrl, index) => {
            const position = start + index;

            qrItems[position] = {
              ...qrItems[position],
              qrDataUrl,
            };
          });

          completed += batch.length;

          setQrProgress(completed);
          setCodes([...qrItems]);
        }

        setNotice(
          `${amount} kode lisensi dan QR berhasil dibuat. Simpan seluruh kode sebelum meninggalkan halaman.`,
        );
      } catch (qrError) {
        setNotice(
          `Kode lisensi berhasil dibuat. ${completed} dari ${amount} QR berhasil diproses. QR yang belum tersedia dapat dibuat ketika diunduh. Detail: ${qrError.message}`,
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
      setError(
        "Browser tidak mengizinkan akses clipboard. Silakan salin kode secara manual.",
      );
    }
  }

  async function handleDownloadPng(item) {
    try {
      const qrDataUrl =
        item.qrDataUrl ||
        (await QRCode.toDataURL(
          item.activationUrl,
          QR_OPTIONS,
        ));

      if (!item.qrDataUrl) {
        setCodes((current) =>
          current.map((currentItem) =>
            currentItem.id === item.id
              ? { ...currentItem, qrDataUrl }
              : currentItem,
          ),
        );
      }

      const anchor = document.createElement("a");
      anchor.href = qrDataUrl;
      anchor.download = `impervious-license-${item.id}.png`;

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } catch (downloadError) {
      setError(`Gagal membuat PNG: ${downloadError.message}`);
    }
  }

  async function handleDownloadSvg(item) {
    try {
      const qrSvg = await QRCode.toString(
        item.activationUrl,
        {
          ...QR_OPTIONS,
          type: "svg",
        },
      );

      downloadBlob(
        qrSvg,
        `impervious-license-${item.id}.svg`,
        "image/svg+xml;charset=utf-8",
      );
    } catch (downloadError) {
      setError(`Gagal membuat SVG: ${downloadError.message}`);
    }
  }

  function handleClearResults() {
    if (generating) return;

    setCodes([]);
    setError("");
    setNotice(
      "Hasil kode yang ditampilkan telah dibersihkan dari halaman ini. Kode yang sudah dibuat tetap tercatat sebagai hash di database dan tidak dapat diambil kembali.",
    );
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
              Buat kode lisensi permanen dan QR aktivasi untuk dibagikan kepada
              pemilik akun.
            </p>
          </div>
          {codes.length > 0 && (
            <button
              type="button"
              onClick={() => window.print()}
              disabled={generating || !areAllQrsReady}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 print:hidden"
            >
              Print QR cards
            </button>
          )}
        </div>
      </header>

      <div className="rounded-2xl border border-amber-300/15 bg-amber-300/6 p-4 text-sm leading-6 text-amber-100/85">
        <strong className="font-semibold text-amber-100">Penting:</strong> kode
        asli hanya ditampilkan pada saat pembuatan. Backend menyimpan hash kode,
        bukan teks aslinya. Salin atau unduh kode dan QR sekarang. Setelah
        halaman ditutup atau dimuat ulang, kode asli tidak dapat dipulihkan.
      </div>

      <form
        onSubmit={handleGenerate}
        className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
      >
        <div className="space-y-2">
          <label
            htmlFor="license-quantity"
            className="block text-sm font-medium text-white/80"
          >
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
          <p className="text-xs text-white/40">
            Minimal 1 dan maksimal {MAX_BATCH} kode per permintaan.
          </p>
        </div>
        <button
          type="submit"
          disabled={generating}
          className="min-h-12 rounded-xl bg-[#c89b55] px-6 py-3 text-sm font-semibold text-[#160e07] transition hover:bg-[#d7ad70] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {generating ? "Membuat kode…" : "Generate License Codes"}
        </button>
      </form>

      {generating && (
        <div className="rounded-xl border border-white/10 bg-white/[0.035] p-4">
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="font-medium text-white/80">
              {qrTotal > 0
                ? "Membuat QR aktivasi..."
                : "Membuat kode lisensi pada server..."}
            </span>

            {qrTotal > 0 && (
              <span className="font-mono text-[#c89b55]">
                {qrProgress} / {qrTotal}
              </span>
            )}
          </div>

          {qrTotal > 0 && (
            <progress
              value={qrProgress}
              max={qrTotal}
              className="mt-3 h-2 w-full accent-[#c89b55]"
            />
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-sm leading-6 text-red-200"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-400/20 bg-emerald-400/6 px-4 py-3 text-sm leading-6 text-emerald-100"
        >
          {notice}
        </div>
      )}

      {codes.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div>
              <h2 className="text-lg font-semibold">Kode yang baru dibuat</h2>
              <p className="mt-1 text-xs text-white/45">
                {codes.length} kode · hanya tersedia pada sesi halaman ini
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearResults}
              disabled={generating}
              className="rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-white/65 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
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
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString("id-ID")
                      : "Baru dibuat"}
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
                    <p className="text-center text-xs text-gray-500">
                      QR belum tersedia
                    </p>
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
                    disabled={generating}
                    className="rounded-lg bg-[#c89b55] px-3 py-2 text-xs font-semibold text-[#160e07] transition hover:bg-[#d7ad70] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Download PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSvg(item)}
                    disabled={generating}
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
