import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createProduct, listProducts } from "@/lib/products";
import type { ProductCategory, ProductInput } from "@/lib/types";

export async function GET() {
  const products = await listProducts();
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as Partial<ProductInput>;
  if (!body.sku || !body.name || body.priceCents === undefined || !body.imageUrl) {
    return NextResponse.json(
      { error: "sku, name, priceCents, and imageUrl are required" },
      { status: 400 },
    );
  }
  const product = await createProduct({
    sku: body.sku,
    name: body.name,
    description: body.description || "",
    priceCents: Number(body.priceCents),
    category: (body.category as ProductCategory) || "other",
    imageUrl: body.imageUrl,
    featured: body.featured,
    inStock: body.inStock,
  });
  return NextResponse.json({ product }, { status: 201 });
}
