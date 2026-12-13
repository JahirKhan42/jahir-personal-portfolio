"use client";
import { useEffect, useRef, useState } from "react";
import { Trash2, X } from "lucide-react";
type Media = { name: string; path: string; url: string; size: number };
async function optimize(file: File): Promise<File> {
  if (file.size > 15 * 1024 * 1024)
    throw Error(`${file.name}: choose a file under 15 MB.`);
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw Error(`${file.name}: use JPG, PNG or WebP.`);
  const bitmap = await createImageBitmap(file);
  if (bitmap.width * bitmap.height > 50000000) {
    bitmap.close();
    throw Error("This image is too large. Resize it on your phone first.");
  }
  const ratio = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
  canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw Error("Image processing is unavailable in this browser.");
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(Error("Image processing failed."))),
      "image/webp",
      0.84,
    ),
  );
  if (blob.size > 2 * 1024 * 1024)
    throw Error("The image is still too large. Choose a smaller photograph.");
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", {
    type: blob.type,
  });
}
async function upload(
  file: File,
  onProgress: (n: number) => void,
): Promise<{ url: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/media");
    xhr.responseType = "json";
    xhr.timeout = 90000;
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable)
        onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve(xhr.response)
        : reject(Error(xhr.response?.error || "Upload failed."));
    xhr.onerror = () =>
      reject(Error("Connection lost. Check the library before retrying."));
    xhr.ontimeout = () =>
      reject(Error("Upload timed out. Check the library before retrying."));
    const body = new FormData();
    body.append("file", file);
    xhr.send(body);
  });
}
export function MediaLibrary({
  onChoose,
}: {
  onChoose?: (url: string) => void;
}) {
  const [files, setFiles] = useState<Media[]>([]),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState("Loading images…"),
    [error, setError] = useState(""),
    [progress, setProgress] = useState(0);
  async function load() {
    const res = await fetch("/api/media", { cache: "no-store" });
    const d = await res.json();
    if (!res.ok) throw Error(d.error);
    setFiles(d.files);
    setStatus("");
  }
  useEffect(() => {
    load().catch((e) => {
      setStatus("");
      setError(e.message);
    });
  }, []);
  return (
    <div>
      <div className="upload-zone">
        <h3>Add photographs</h3>
        <p>
          Select several JPG, PNG or WebP images. Images are resized and
          optimized before uploading. Uploaded files have public URLs.
        </p>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          aria-label="Choose photographs to upload"
          disabled={busy}
          onChange={async (e) => {
            const selected = Array.from(e.target.files || []);
            if (!selected.length) return;
            setBusy(true);
            setError("");
            let completed = 0;
            for (const [i, file] of selected.entries()) {
              try {
                setProgress(0);
                setStatus(
                  `Optimizing ${i + 1} of ${selected.length}: ${file.name}`,
                );
                const optimized = await optimize(file);
                setStatus(
                  `Uploading ${i + 1} of ${selected.length}: ${file.name}`,
                );
                await upload(optimized, (n) => {
                  setProgress(n);
                  if (n === 100) setStatus(`Saving ${file.name}…`);
                });
                completed++;
              } catch (err) {
                setError(err instanceof Error ? err.message : "Upload failed.");
                break;
              }
            }
            try {
              await load();
              setStatus(
                `${completed} image${completed === 1 ? "" : "s"} uploaded.`,
              );
            } catch (err) {
              setError(
                err instanceof Error
                  ? err.message
                  : "Could not refresh images.",
              );
            } finally {
              setBusy(false);
              e.target.value = "";
            }
          }}
        />
        {busy && (
          <progress max="100" value={progress} aria-label="Upload progress" />
        )}
        {status && (
          <p className="upload-progress" role="status">
            {status}
          </p>
        )}
      </div>
      {error && (
        <p className="studio-notice error" role="alert">
          {error}
        </p>
      )}
      <div className="media-grid">
        {files.map((file) => (
          <article className="media-card" key={file.path}>
            {onChoose ? (
              <button
                className="media-choose"
                onClick={() => onChoose(file.url)}
                aria-label={`Choose image ${file.name}`}
              >
                <img
                  src={file.url}
                  alt="Uploaded portfolio image"
                  loading="lazy"
                  width="300"
                  height="200"
                />
              </button>
            ) : (
              <img
                src={file.url}
                alt="Uploaded portfolio image"
                loading="lazy"
                width="300"
                height="200"
              />
            )}
            <div>
              <span>{Math.round((file.size || 0) / 1024)} KB</span>
              <button
                className="icon-button danger"
                disabled={busy}
                aria-label="Delete unused image permanently"
                onClick={async () => {
                  if (
                    !window.confirm(
                      "Permanently delete this unused image from storage? This cannot be undone.",
                    )
                  )
                    return;
                  setError("");
                  setBusy(true);
                  try {
                    const res = await fetch("/api/media", {
                      method: "DELETE",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ path: file.path }),
                    });
                    const data = await res.json();
                    if (!res.ok) throw Error(data.error);
                    await load();
                    setStatus("Image deleted.");
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : "Delete failed.",
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </article>
        ))}
      </div>
      {!files.length && !busy && !status && (
        <p className="empty-state">
          Your uploaded photographs will appear here.
        </p>
      )}
    </div>
  );
}
export function ImagePicker({
  onChoose,
  onClose,
}: {
  onChoose: (url: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    return () => ref.current?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="studio-dialog"
      onCancel={onClose}
      onClose={onClose}
    >
      <div className="dialog-head">
        <h2>Choose an image</h2>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Close image picker"
        >
          <X size={19} />
        </button>
      </div>
      <p className="muted">
        Upload a photograph or select one from your library.
      </p>
      <MediaLibrary
        onChoose={(url) => {
          onChoose(url);
          onClose();
        }}
      />
    </dialog>
  );
}
