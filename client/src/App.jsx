import { useEffect, useState } from "react";
import Axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

const INITIAL_FORM_DATA = {
  kost_name: "",
  address: "",
  price: "",
  distance: "",
  wide: "",
  facility: "",
  security: "",
};

const PRICE_OPTIONS = [
  { label: "Sangat Murah (< Rp 600.000)", value: 5 }, // 5 = Paling Jos
  { label: "Murah (Rp 600.000 - Rp 900.000)", value: 4 },
  { label: "Cukup (Rp 900.000 - Rp 1.200.000)", value: 3 },
  { label: "Mahal (Rp 1.200.000 - Rp 1.500.000)", value: 2 },
  { label: "Sangat Mahal (> Rp 1.500.000)", value: 1 }, // 1 = Paling Berat
];

const DISTANCE_OPTIONS = [
  { label: "Sangat Dekat (< 500 M)", value: 5 }, // 5 = Paling Jos
  { label: "Dekat (500 M - 1 Km)", value: 4 },
  { label: "Cukup (1 - 3 Km)", value: 3 },
  { label: "Jauh (3 - 5 Km)", value: 2 },
  { label: "Sangat Jauh (> 5 Km)", value: 1 }, // 1 = Paling Capek
];

const WIDE_OPTIONS = [
  { label: "Sangat Luas (> 16 m2)", value: 5 },
  { label: "Luas (12 m2 - 16 m2)", value: 4 },
  { label: "Standar (9 m2 - 12 m2)", value: 3 },
  { label: "Sempit (6 m2 - 9 m2)", value: 2 },
  { label: "Sangat Sempit (< 6 m2)", value: 1 },
];

const SECURITY_OPTIONS = [
  { label: "***** Sangat Aman", value: 5 },
  { label: "**** Aman", value: 4 },
  { label: "*** Cukup", value: 3 },
  { label: "** Biasa/Standar", value: 2 },
  { label: "* Kurang", value: 1 },
];

const FACILITY_OPTIONS = [
  { label: "***** Sangat Lengkap", value: 5 },
  { label: "**** Lengkap", value: 4 },
  { label: "*** Biasa/Standar", value: 3 },
  { label: "** Minim", value: 2 },
  { label: "* Sangat Minim", value: 1 },
];

const OPTIONS_BY_FIELD = {
  price: PRICE_OPTIONS,
  distance: DISTANCE_OPTIONS,
  wide: WIDE_OPTIONS,
  security: SECURITY_OPTIONS,
  facility: FACILITY_OPTIONS,
};

const FORM_FIELDS = [
  {
    key: "kost_name",
    label: "Nama Kos",
    type: "text",
    placeholder: "Contoh: Kost Melati",
  },
  {
    key: "address",
    label: "Alamat Kos",
    type: "textarea",
    placeholder: "Contoh: Jl. Mawar No. 10",
  },
  { key: "price", label: "Harga Sewa", type: "select", options: PRICE_OPTIONS },
  {
    key: "distance",
    label: "Jarak ke Kampus/Tempat Kerja",
    type: "select",
    options: DISTANCE_OPTIONS,
  },
  { key: "wide", label: "Luas Kamar", type: "select", options: WIDE_OPTIONS },
  {
    key: "security",
    label: "Tingkat Keamanan",
    type: "select",
    options: SECURITY_OPTIONS,
  },
  {
    key: "facility",
    label: "Kelengkapan Fasilitas",
    type: "select",
    options: FACILITY_OPTIONS,
  },
];

const getCriteriaLabel = (fieldKey, value) => {
  const selectedOption = OPTIONS_BY_FIELD[fieldKey]?.find(
    (option) => option.value === Number(value),
  );
  return selectedOption ? selectedOption.label : "-";
};

const normalizeCompareResult = (item) => {
  const source = item?.Kost || item?.kost || item || {};

  return {
    id: Number(source.id || item?.id || 0),
    kost_name: String(source.kost_name || item?.kost_name || "-"),
    address: String(source.address || item?.address || "-"),
    price: Number(source.price || item?.price || 0),
    distance: Number(source.distance || item?.distance || 0),
    wide: Number(source.wide || item?.wide || 0),
    facility: Number(source.facility || item?.facility || 0),
    security: Number(source.security || item?.security || 0),
    score: Number(item?.score || source.score || 0),
  };
};

const App = () => {
  const [kosts, setKosts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComparing, setIsComparing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [formMode, setFormMode] = useState("create");
  const [selectedKostId, setSelectedKostId] = useState(null);
  const [selectedKostIds, setSelectedKostIds] = useState([]);
  const [compareResults, setCompareResults] = useState([]);
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [compareError, setCompareError] = useState("");
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  const isEditMode = formMode === "edit";

  const resetFormState = () => {
    setFormData(INITIAL_FORM_DATA);
    setFormMode("create");
    setSelectedKostId(null);
    setSubmitError("");
  };

  const fetchKosts = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await Axios.get(`${API_URL}/`);
      const rows = Array.isArray(response?.data?.data)
        ? response.data.data
        : [];
      setKosts(rows);
    } catch (err) {
      setError(
        "Gagal memuat data kost. Pastikan API berjalan di http://localhost:8080.",
      );
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchKosts();
  }, []);

  useEffect(() => {
    setSelectedKostIds((prev) => {
      const validIds = new Set(kosts.map((kost) => kost.id));
      return prev.filter((id) => validIds.has(id));
    });
  }, [kosts]);

  const openCreateModal = () => {
    setIsCompareModalOpen(false);
    resetFormState();
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetFormState();
  };

  const openEditModal = async (id) => {
    setSubmitError("");

    try {
      const response = await Axios.get(`${API_URL}/${id}`);
      const kost = response?.data?.data;

      if (!kost || !kost.id) {
        setError("Gagal memuat detail data kost untuk diedit.");
        return;
      }

      setFormData({
        kost_name: String(kost.kost_name || ""),
        address: String(kost.address || ""),
        price: String(kost.price || ""),
        distance: String(kost.distance || ""),
        wide: String(kost.wide || ""),
        facility: String(kost.facility || ""),
        security: String(kost.security || ""),
      });
      setFormMode("edit");
      setSelectedKostId(kost.id);
      setIsCompareModalOpen(false);
      setIsModalOpen(true);
    } catch (err) {
      setError("Gagal memuat detail data kost untuk diedit.");
      console.error(err);
    }
  };

  const closeCompareModal = () => {
    setIsCompareModalOpen(false);
    setIsComparing(false);
    setCompareError("");
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleSelectCard = (id) => {
    setSelectedKostIds((prev) =>
      prev.includes(id)
        ? prev.filter((selectedId) => selectedId !== id)
        : [...prev, id],
    );
  };

  const validateForm = () => {
    const textKeys = ["kost_name", "address"];
    const selectKeys = ["price", "distance", "wide", "facility", "security"];

    const hasEmptyText = textKeys.some((key) => !formData[key].trim());
    if (hasEmptyText) {
      return "Semua field wajib diisi.";
    }

    const hasInvalidSelect = selectKeys.some((key) => {
      const value = Number(formData[key]);
      return Number.isNaN(value) || value < 1 || value > 5;
    });

    if (hasInvalidSelect) {
      return "Semua nilai kriteria wajib dipilih dari opsi yang tersedia.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");

    const validationError = validateForm();
    if (validationError) {
      setSubmitError(validationError);
      return;
    }

    const payload = {
      kost_name: formData.kost_name.trim(),
      address: formData.address.trim(),
      price: Number(formData.price),
      distance: Number(formData.distance),
      wide: Number(formData.wide),
      facility: Number(formData.facility),
      security: Number(formData.security),
    };

    setIsSubmitting(true);

    try {
      if (isEditMode && selectedKostId) {
        await Axios.put(`${API_URL}/${selectedKostId}`, payload);
      } else {
        await Axios.post(`${API_URL}/`, payload);
      }

      closeModal();
      await fetchKosts();
    } catch (err) {
      setSubmitError(
        isEditMode
          ? "Gagal mengubah data kost. Silakan coba lagi."
          : "Gagal menambahkan data kost. Silakan coba lagi.",
      );
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    const isConfirmed = window.confirm("Yakin ingin menghapus data kos ini?");
    if (!isConfirmed) {
      return;
    }

    setError("");
    setDeletingId(id);

    try {
      await Axios.delete(`${API_URL}/${id}`);
      setSelectedKostIds((prev) =>
        prev.filter((selectedId) => selectedId !== id),
      );
      await fetchKosts();
    } catch (err) {
      setError("Gagal menghapus data kost. Silakan coba lagi.");
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleCompare = async () => {
    if (selectedKostIds.length < 2) {
      return;
    }

    setCompareError("");
    setCompareResults([]);
    setIsModalOpen(false);
    setIsCompareModalOpen(true);
    setIsComparing(true);

    try {
      const response = await Axios.post(`${API_URL}/compare`, {
        ids: selectedKostIds,
      });

      const rawRows = Array.isArray(response?.data?.data)
        ? response.data.data
        : [];
      setCompareResults(rawRows.map(normalizeCompareResult));
    } catch (err) {
      setCompareError(
        "Gagal memuat hasil perbandingan. Silakan cek data terpilih lalu coba lagi.",
      );
      console.error(err);
    } finally {
      setIsComparing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-slate-50 to-white text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs tracking-[0.35em] text-blue-600">
              SMART KOST DIRECTORY
            </p>
            <h1 className="text-2xl font-black tracking-tight [font-family:'Avenir_Next','Segoe_UI',sans-serif] sm:text-3xl">
              Carikost
            </h1>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Tambah Kost
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="mb-6 rounded-3xl border border-blue-100 bg-white/85 p-6 shadow-sm backdrop-blur">
          <div>
            <h2 className="text-xl font-bold tracking-tight [font-family:'Avenir_Next','Segoe_UI',sans-serif] sm:text-2xl">
              Data Kost
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Kelola data kost dan kriterianya. Gunakan tombol Tambah Kost untuk
              menambahkan data baru.
            </p>
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-12 text-center text-slate-600 shadow-sm">
            Memuat data kost...
          </div>
        ) : kosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center text-slate-600 shadow-sm">
            Belum ada data kost. Klik tombol Tambah Kost untuk menambahkan data
            pertama.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {kosts.map((kost) => (
              <article
                key={kost.id}
                role="button"
                tabIndex={0}
                aria-pressed={selectedKostIds.includes(kost.id)}
                onClick={() => toggleSelectCard(kost.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggleSelectCard(kost.id);
                  }
                }}
                className={`rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
                  selectedKostIds.includes(kost.id)
                    ? "border-blue-500 ring-2 ring-blue-100"
                    : "border-slate-200"
                }`}
              >
                <h3 className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900">
                  {selectedKostIds.includes(kost.id) && (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                      {"\u2713"}
                    </span>
                  )}
                  <span>{kost.kost_name}</span>
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                  {kost.address}
                </p>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Harga Sewa</dt>
                    <dd className="max-w-[62%] text-right font-semibold text-slate-900">
                      {getCriteriaLabel("price", kost.price)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Jarak</dt>
                    <dd className="max-w-[62%] text-right font-semibold text-slate-900">
                      {getCriteriaLabel("distance", kost.distance)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Luas Kamar</dt>
                    <dd className="max-w-[62%] text-right font-semibold text-slate-900">
                      {getCriteriaLabel("wide", kost.wide)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Fasilitas</dt>
                    <dd className="max-w-[62%] text-right font-semibold text-slate-900">
                      {getCriteriaLabel("facility", kost.facility)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Keamanan</dt>
                    <dd className="max-w-[62%] text-right font-semibold text-slate-900">
                      {getCriteriaLabel("security", kost.security)}
                    </dd>
                  </div>
                </dl>
                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      openEditModal(kost.id);
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleDelete(kost.id);
                    }}
                    disabled={deletingId === kost.id}
                    className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deletingId === kost.id ? "Menghapus..." : "Hapus"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <div
        className={`fixed bottom-6 left-1/2 z-30 -translate-x-1/2 transition duration-300 ${
          selectedKostIds.length >= 2
            ? "translate-y-0 opacity-100"
            : "translate-y-16 opacity-0 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={handleCompare}
          disabled={selectedKostIds.length < 2 || isComparing}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
        >
          Bandingkan
        </button>
      </div>

      <div
        aria-hidden={!isCompareModalOpen}
        className={`fixed inset-0 z-[60] bg-slate-900/30 backdrop-blur-sm transition duration-200 ${
          isCompareModalOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
        onClick={closeCompareModal}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="hasil-perbandingan-title"
        className={`fixed left-1/2 top-1/2 z-[70] w-[92%] max-w-3xl -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white p-6 shadow-2xl transition duration-200 sm:p-8 ${
          isCompareModalOpen
            ? "visible scale-100 opacity-100"
            : "invisible scale-95 opacity-0"
        }`}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2
              id="hasil-perbandingan-title"
              className="text-xl font-bold tracking-tight text-slate-900"
            >
              Hasil Perbandingan Kos
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Menampilkan urutan rekomendasi dari data kos yang dipilih.
            </p>
          </div>
          <button
            type="button"
            onClick={closeCompareModal}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition hover:bg-slate-100"
          >
            Tutup
          </button>
        </div>

        {compareError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {compareError}
          </div>
        )}

        {isComparing ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center text-slate-600">
            Memuat hasil perbandingan...
          </div>
        ) : compareResults.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-slate-600">
            Belum ada hasil perbandingan untuk ditampilkan.
          </div>
        ) : (
          <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
            {compareResults.map((item, index) => {
              const rank = index + 1;
              const isPinned = rank <= 3;

              return (
                <article
                  key={`${item.id}-${rank}`}
                  className="rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        Peringkat {rank}
                      </p>
                      <h3 className="text-base font-bold text-slate-900">
                        {item.kost_name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {item.address}
                      </p>
                    </div>
                    <div className="text-right">
                      {isPinned && (
                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">
                          {"\ud83d\udccc"} Rekomendasi
                        </span>
                      )}
                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        Score: {item.score.toFixed(6)}
                      </p>
                    </div>
                  </div>
                  <dl className="mt-3 grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2">
                      <dt className="text-slate-500">Harga</dt>
                      <dd className="text-right font-semibold text-slate-900">
                        {getCriteriaLabel("price", item.price)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2">
                      <dt className="text-slate-500">Jarak</dt>
                      <dd className="text-right font-semibold text-slate-900">
                        {getCriteriaLabel("distance", item.distance)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2">
                      <dt className="text-slate-500">Luas</dt>
                      <dd className="text-right font-semibold text-slate-900">
                        {getCriteriaLabel("wide", item.wide)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2">
                      <dt className="text-slate-500">Fasilitas</dt>
                      <dd className="text-right font-semibold text-slate-900">
                        {getCriteriaLabel("facility", item.facility)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2 md:col-span-2">
                      <dt className="text-slate-500">Keamanan</dt>
                      <dd className="text-right font-semibold text-slate-900">
                        {getCriteriaLabel("security", item.security)}
                      </dd>
                    </div>
                  </dl>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <div
        aria-hidden={!isModalOpen}
        className={`fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm transition duration-200 ${
          isModalOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
        onClick={closeModal}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tambah-kost-title"
        className={`fixed left-1/2 top-1/2 z-50 w-[92%] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white p-6 shadow-2xl transition duration-200 sm:p-8 ${
          isModalOpen
            ? "visible scale-100 opacity-100"
            : "invisible scale-95 opacity-0"
        }`}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2
              id="tambah-kost-title"
              className="text-xl font-bold tracking-tight text-slate-900"
            >
              {isEditMode ? "Edit Kost" : "Tambah Kost"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {isEditMode
                ? "Perbarui data kost pada form berikut."
                : "Isi form berikut untuk menambahkan data kost baru."}
            </p>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition hover:bg-slate-100"
          >
            Tutup
          </button>
        </div>

        {submitError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {FORM_FIELDS.map((field) => (
              <label
                key={field.key}
                className={field.type === "textarea" ? "md:col-span-2" : ""}
              >
                <span className="mb-1 block text-sm font-medium text-slate-700">
                  {field.label}
                </span>
                {field.type === "textarea" ? (
                  <textarea
                    name={field.key}
                    rows={3}
                    value={formData[field.key]}
                    onChange={handleInputChange}
                    placeholder={field.placeholder}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
                ) : field.type === "select" ? (
                  <select
                    name={field.key}
                    value={formData[field.key]}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  >
                    <option value="">Pilih opsi</option>
                    {field.options.map((option) => (
                      <option
                        key={`${field.key}-${option.value}`}
                        value={String(option.value)}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    name={field.key}
                    type={field.type}
                    min={field.type === "number" ? "1" : undefined}
                    value={formData[field.key]}
                    onChange={handleInputChange}
                    placeholder={field.placeholder}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
                )}
              </label>
            ))}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
            >
              {isSubmitting
                ? "Menyimpan..."
                : isEditMode
                  ? "Simpan Perubahan"
                  : "Simpan Kost"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default App;
