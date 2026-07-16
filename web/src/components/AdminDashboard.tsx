"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Product, ProductCategory } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import { formatPrice } from "@/lib/money";

type Props = {
  initialProducts: Product[];
  authenticated: boolean;
};

const emptyForm = {
  sku: "",
  name: "",
  description: "",
  price: "",
  category: "tanks" as ProductCategory,
  featured: false,
  inStock: true,
};

export function AdminDashboard({ initialProducts, authenticated }: Props) {
  const router = useRouter();
  const [authed, setAuthed] = useState(authenticated);
  const [password, setPassword] = useState("");
  const [products, setProducts] = useState(initialProducts);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);

  const totalValue = useMemo(
    () => products.reduce((s, p) => s + p.priceCents, 0),
    [products],
  );

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) throw new Error("Wrong password");
      setAuthed(true);
      setPassword("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthed(false);
    router.refresh();
  }

  function onFile(f: File | null) {
    setFile(f);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  function loadEdit(p: Product) {
    setEditId(p.id);
    setForm({
      sku: p.sku,
      name: p.name,
      description: p.description,
      price: (p.priceCents / 100).toFixed(2),
      category: p.category,
      featured: p.featured,
      inStock: p.inStock,
    });
    setPreview(p.imageUrl);
    setFile(null);
    setMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditId(null);
    setForm(emptyForm);
    onFile(null);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMsg(null);
    try {
      let imageUrl = preview && preview.startsWith("/") ? preview : "";
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        const up = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await up.json();
        if (!up.ok) throw new Error(data.error || "Upload failed");
        imageUrl = data.url as string;
      }
      if (!imageUrl) throw new Error("Add a product photo");

      const priceCents = Math.round(parseFloat(form.price || "0") * 100);
      if (!form.sku || !form.name || Number.isNaN(priceCents)) {
        throw new Error("Item #, name, and price are required");
      }

      const payload = {
        sku: form.sku,
        name: form.name,
        description: form.description,
        priceCents,
        category: form.category,
        imageUrl,
        featured: form.featured,
        inStock: form.inStock,
      };

      const res = await fetch(
        editId ? `/api/products/${editId}` : "/api/products",
        {
          method: editId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      if (editId) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editId ? data.product : p)),
        );
        setMsg("Specimen updated");
      } else {
        setProducts((prev) => [data.product, ...prev]);
        setMsg("Specimen added to the live shop");
      }
      resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Remove this product from the shop?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setProducts((prev) => prev.filter((p) => p.id !== id));
      if (editId === id) resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  }

  if (!authed) {
    return (
      <div className="admin-login shell">
        <form className="admin-login-card" onSubmit={login}>
          <p className="eyebrow">Backoffice · tank inventory lab</p>
          <h1>Owner dashboard</h1>
          <p className="lede">
            Sign in to photograph items, assign numbers, set prices, and push them
            live to the shop floor.
          </p>
          <label>
            Admin password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={busy}>
            {busy ? "Opening vault…" : "Enter lab"}
          </button>
          <p className="form-note">
            Default local password is in <code>.env.local</code> (
            <code>ADMIN_PASSWORD</code>). Change it before production.
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="admin-shell shell">
      <header className="admin-top">
        <div>
          <p className="eyebrow">Inventory lab</p>
          <h1>Add tanks & support gear</h1>
          <p className="lede">
            Capture a photo, stamp an item number, set a price — it appears on the
            public shop immediately.
          </p>
        </div>
        <div className="admin-stats">
          <div>
            <small>Specimens</small>
            <strong>{products.length}</strong>
          </div>
          <div>
            <small>Catalog value</small>
            <strong>{formatPrice(totalValue)}</strong>
          </div>
          <button type="button" className="btn btn-ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>

      <div className="admin-grid">
        <form className="admin-form glass-panel" onSubmit={save}>
          <h2>{editId ? "Edit specimen" : "New specimen"}</h2>

          <div className="photo-drop">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Product preview" />
            ) : (
              <div className="photo-placeholder">
                <span>📷</span>
                <p>Take or choose a product photo</p>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => onFile(e.target.files?.[0] || null)}
            />
          </div>

          <label>
            Item number / SKU
            <input
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              placeholder="TANK-75G-BLACK"
              required
            />
          </label>
          <label>
            Product name
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="75-Gallon rimless aquarium"
              required
            />
          </label>
          <label>
            Description
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What's in the box, sizes, who it's for…"
            />
          </label>
          <div className="form-row">
            <label>
              Price (USD)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="199.00"
                required
              />
            </label>
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as ProductCategory,
                  })
                }
              >
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="check-row">
            <label>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
              />
              Feature on homepage
            </label>
            <label>
              <input
                type="checkbox"
                checked={form.inStock}
                onChange={(e) =>
                  setForm({ ...form, inStock: e.target.checked })
                }
              />
              In stock
            </label>
          </div>

          {error && <p className="form-error">{error}</p>}
          {msg && <p className="form-ok">{msg}</p>}

          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? "Saving…" : editId ? "Update product" : "Add to shop"}
            </button>
            {editId && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={resetForm}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>

        <section className="admin-list glass-panel">
          <h2>Live inventory</h2>
          {products.length === 0 && (
            <p className="empty">No products yet — add your first specimen.</p>
          )}
          <ul className="inventory-list">
            {products.map((p) => (
              <li key={p.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.imageUrl} alt="" />
                <div>
                  <strong>{p.name}</strong>
                  <span>
                    {p.sku} · {CATEGORY_LABELS[p.category]} ·{" "}
                    {formatPrice(p.priceCents)}
                  </span>
                </div>
                <div className="inv-actions">
                  <button type="button" onClick={() => loadEdit(p)}>
                    Edit
                  </button>
                  <button type="button" onClick={() => remove(p.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
