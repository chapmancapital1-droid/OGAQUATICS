import { AdminDashboard } from "@/components/AdminDashboard";
import { isAdminAuthenticated } from "@/lib/auth";
import { listProducts } from "@/lib/products";

export const metadata = {
  title: "Owner dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const [products, authenticated] = await Promise.all([
    listProducts(),
    isAdminAuthenticated(),
  ]);

  return (
    <AdminDashboard
      initialProducts={products}
      authenticated={authenticated}
    />
  );
}
