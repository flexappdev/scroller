import { Loader } from "@/components/Loader";

// Shown inside the header and footer while any page without its own skeleton loads.
export default function Loading() {
  return (
    <div className="flex min-h-[70dvh] items-center justify-center px-6">
      <Loader label="Loading Scroller" className="text-base" />
    </div>
  );
}
