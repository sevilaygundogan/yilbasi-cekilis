import type { Metadata } from "next";
import { OrganizerView } from "@/ui/components/OrganizerView";

export const metadata: Metadata = { robots: { index: false } };

export default async function OrganizerPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  return <OrganizerView roomId={roomId} />;
}
