import { AdminGuard } from "@/components/admin/admin-guard";
import { AppToaster } from "@/components/feedback/app-toaster";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppToaster>
      <AdminGuard>{children}</AdminGuard>
    </AppToaster>
  );
}
