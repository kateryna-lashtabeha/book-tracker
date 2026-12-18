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
    <div className="relative h-[180px] w-[120px] shrink-0 overflow-hidden">
          {coverId !== null && !hasError ? (
              <Image
                  className="h-full w-full object-contain"
                  src={coverUrl(coverId)}
                  alt={`Обкладинка книги ${title}`}
                  width={120}
                  height={180}
                  onError={() => setHasError(true)}
              />
          ) : (
              <div className="flex h-full w-full items-center justify-center bg-gray-100 p-2 text-center text-sm text-gray-500">
                  {title}
              </div>
          )}
    </div>
  );
}