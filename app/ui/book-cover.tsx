"use client";

import { useState } from "react";
import Image from "next/image";
import { coverUrl } from "@/lib/cover";

type BookCoverProps = {
  coverId: number | null;
  title: string;
};

export default function BookCover({
  coverId,
  title,
}: BookCoverProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="relative h-24 w-16 shrink-0 overflow-hidden">
          {coverId !== null && !hasError ? (
              <Image
                  className="h-full w-full object-cover"
                  src={coverUrl(coverId)}
                  alt=""
                  width={64}
                  height={96}
                  sizes="64px"
                  onError={() => setHasError(true)}
              />
          ) : (
              <div className="flex h-full w-full items-center justify-center bg-gray-100 p-2 text-center text-sm text-gray-500" aria-hidden="true">
                  {title}
              </div>
          )}
    </div>
  );
}