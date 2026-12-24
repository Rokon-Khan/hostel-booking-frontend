import { ArrowLeftIcon } from "lucide-react";
import Image from "next/image";

import { Brand } from "@/components/shared/brand";
// import { ThemeToggle } from '@/components/theme-toggle'
import { ButtonLink } from "@/components/shared/button-link";

export function AuthShell({
  children,
  image,
  imageAlt,
  quote,
  author,
  authorDetail,
}: {
  children: React.ReactNode;
  image: string;
  imageAlt: string;
  quote: string;
  author: string;
  authorDetail: string;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Brand />
          <div className="flex items-center gap-1">
            {/* <ThemeToggle /> */}
            <ButtonLink variant="ghost" size="sm" href="/">
              <ArrowLeftIcon data-icon="inline-start" />
              Back to site
            </ButtonLink>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-[25rem] flex-1 flex-col justify-center py-10">
          {children}
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Role checks run on every request — students, managers and admins each
          land in their own dashboard.
        </p>
      </div>

      <div className="relative hidden overflow-hidden lg:block">
        <Image
          src={image}
          alt={imageAlt}
          fill
          sizes="50vw"
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
        <figure className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-10 xl:p-14">
          <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            From the Thikana noticeboard
          </span>
          <blockquote className="max-w-lg font-display text-2xl leading-snug font-medium text-balance text-white xl:text-[1.75rem]">
            &ldquo;{quote}&rdquo;
          </blockquote>
          <figcaption className="text-sm text-white/80">
            <span className="font-semibold text-white">{author}</span> ·{" "}
            {authorDetail}
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
