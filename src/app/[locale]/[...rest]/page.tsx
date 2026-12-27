import { notFound } from "next/navigation";

/** Sends unknown URLs to the translated not-found screen in this locale's layout. */
export default function UnknownRoutePage() {
  notFound();
}
