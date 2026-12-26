import type { Metadata } from "next";
import { getVidaiFeed } from "@/lib/vidai";
import VidaiClient from "./VidaiClient";

export const revalidate = 900;

export const metadata: Metadata = {
  title: "VIDAI",
  description: "Short videos on AI, science, history and ideas, newest first.",
  alternates: { canonical: "/vidai" },
};

export default async function VidaiPage() {
  return <VidaiClient {...(await getVidaiFeed())} />;
}
