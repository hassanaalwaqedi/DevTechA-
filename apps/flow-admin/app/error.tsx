"use client";
import { DataState } from "@/components/ui";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <DataState state="error" retry={reset} />;
}
