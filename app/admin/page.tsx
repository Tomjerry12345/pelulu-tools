import { notFound } from "next/navigation";
import AdminClient from "./AdminClient";

// Panel admin hanya aktif saat `npm run dev` (lokal). Di production -> 404.
export default function AdminPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  return <AdminClient />;
}
