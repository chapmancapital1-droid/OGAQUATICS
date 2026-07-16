import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Product, ProductInput } from "./types";

const DATA_PATH = path.join(process.cwd(), "data", "products.json");

async function ensureFile() {
  try {
    await fs.access(DATA_PATH);
  } catch {
    await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
    await fs.writeFile(DATA_PATH, "[]", "utf8");
  }
}

export async function listProducts(): Promise<Product[]> {
  await ensureFile();
  const raw = await fs.readFile(DATA_PATH, "utf8");
  const items = JSON.parse(raw) as Product[];
  return items.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export async function getProduct(id: string): Promise<Product | null> {
  const all = await listProducts();
  return all.find((p) => p.id === id) ?? null;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const all = await listProducts();
  const now = new Date().toISOString();
  const product: Product = {
    id: randomUUID(),
    sku: input.sku.trim(),
    name: input.name.trim(),
    description: input.description.trim(),
    priceCents: Math.max(0, Math.round(input.priceCents)),
    category: input.category,
    imageUrl: input.imageUrl,
    featured: Boolean(input.featured),
    inStock: input.inStock !== false,
    createdAt: now,
    updatedAt: now,
  };
  all.unshift(product);
  await fs.writeFile(DATA_PATH, JSON.stringify(all, null, 2), "utf8");
  return product;
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput>,
): Promise<Product | null> {
  const all = await listProducts();
  const idx = all.findIndex((p) => p.id === id);
  if (idx < 0) return null;
  const prev = all[idx];
  const next: Product = {
    ...prev,
    ...input,
    sku: input.sku?.trim() ?? prev.sku,
    name: input.name?.trim() ?? prev.name,
    description: input.description?.trim() ?? prev.description,
    priceCents:
      input.priceCents !== undefined
        ? Math.max(0, Math.round(input.priceCents))
        : prev.priceCents,
    updatedAt: new Date().toISOString(),
  };
  all[idx] = next;
  await fs.writeFile(DATA_PATH, JSON.stringify(all, null, 2), "utf8");
  return next;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const all = await listProducts();
  const next = all.filter((p) => p.id !== id);
  if (next.length === all.length) return false;
  await fs.writeFile(DATA_PATH, JSON.stringify(next, null, 2), "utf8");
  return true;
}

export { formatPrice } from "./money";
