import { AppToaster } from "@/components/feedback/app-toaster";

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return <AppToaster>{children}</AppToaster>;
}
