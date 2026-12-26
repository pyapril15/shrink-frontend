"use client";

import { useEffect, useRef } from "react";
import { Download, ExternalLink, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { CopyButton } from "@/components/copy-button";
import { getShortRedirectUrl } from "@/lib/env";
import type { ShortUrlRecord } from "@/lib/types";

interface QrCodeModalProps {
  link: Pick<ShortUrlRecord, "short_code" | "original_url"> | null;
  onClose: () => void;
}

export function QrCodeModal({ link, onClose }: QrCodeModalProps) {
  const svgContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!link) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [link, onClose]);

  if (!link) {
    return null;
  }

  const shortUrl = getShortRedirectUrl(link.short_code);

  function handleDownloadSvg() {
    const svgElement = svgContainerRef.current?.querySelector("svg");
    if (!svgElement || !link) {
      return;
    }
    const serialized = new XMLSerializer().serializeToString(svgElement);
    const blob = new Blob([serialized], {
      type: "image/svg+xml;charset=utf-8",
    });
    const objectUrl = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement("a");
    downloadAnchor.href = objectUrl;
    downloadAnchor.download = `shrink-${link.short_code}.svg`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);
    URL.revokeObjectURL(objectUrl);
  }

  function handleDownloadPng() {
    const svgElement = svgContainerRef.current?.querySelector("svg");
    if (!svgElement || !link) {
      return;
    }
    const serialized = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([serialized], {
      type: "image/svg+xml;charset=utf-8",
    });
    const svgUrl = URL.createObjectURL(svgBlob);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const size = 512;
      const padding = 48;
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      if (context) {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, size, size);
        context.drawImage(image, padding, padding, size - padding * 2, size - padding * 2);
        const pngUrl = canvas.toDataURL("image/png");
        const downloadAnchor = document.createElement("a");
        downloadAnchor.href = pngUrl;
        downloadAnchor.download = `shrink-${link.short_code}.png`;
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        document.body.removeChild(downloadAnchor);
      }
      URL.revokeObjectURL(svgUrl);
    };
    image.src = svgUrl;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-zinc-900">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="qr-modal-title"
              className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
            >
              QR Code
            </h2>
            <p className="mt-0.5 truncate font-mono text-xs text-emerald-600 dark:text-emerald-400">
              /{link.short_code}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR dialog"
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          ref={svgContainerRef}
          className="mx-auto flex w-fit items-center justify-center rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs"
        >
          <QRCodeSVG
            value={shortUrl}
            size={184}
            level="M"
            bgColor="#ffffff"
            fgColor="#09090b"
          />
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-white/10 dark:bg-zinc-950/70">
          <span className="truncate font-mono text-[11.5px] text-zinc-700 dark:text-zinc-300">
            {shortUrl}
          </span>
          <div className="flex shrink-0 items-center gap-0.5">
            <CopyButton value={shortUrl} label="Copy short link" />
            <a
              href={shortUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${shortUrl}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 transition hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PNG</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download SVG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
