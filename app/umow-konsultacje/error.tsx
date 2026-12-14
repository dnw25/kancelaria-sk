"use client";

import { ErrorNotice } from "@/components/ErrorNotice";

export default function Error({ error }: { error: Error }) {
  return <ErrorNotice error={error} />;
}
