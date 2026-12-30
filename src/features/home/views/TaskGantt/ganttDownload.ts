import { ApiError } from "../../../../core/api/httpClient";

export function pdfName(disposition: string, project: string, date: string) {
  const encoded = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(disposition);
  const plain = /filename\s*=\s*(?:"([^"]+)"|([^;]+))/i.exec(disposition);
  let name = plain?.[1] ?? plain?.[2] ?? "";
  if (encoded) {
    try {
      name = decodeURIComponent(encoded[1]);
    } catch {
      name = "";
    }
  }
  name = name.trim();
  if (/^[\p{L}\p{N}_][\p{L}\p{N} _().-]{0,210}\.pdf$/iu.test(name))
    return name;
  const safe = project.replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "");
  return `Gantt_${safe.slice(0, 90) || "Proyecto"}_${date}.pdf`;
}

export async function isPdf(file: Blob) {
  if (!(file instanceof Blob) || file.type.split(";")[0] !== "application/pdf")
    return false;
  const [header, tail] = await Promise.all([
    file.slice(0, 8).text(),
    file.slice(-1024).text(),
  ]);
  return /^%PDF-\d\.\d/.test(header) && tail.trimEnd().endsWith("%%EOF");
}

export function downloadPdf(file: Blob, name: string) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(file);
  try {
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}

export function exportError(error: unknown) {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        return "Tu sesión expiró. Vuelve a iniciar sesión.";
      case 403:
        return "No tienes permiso para exportar este proyecto.";
      case 404:
        return "El proyecto ya no está disponible.";
      case 400:
        return "Revisa las fechas y la estructura del cronograma.";
      case undefined:
        return "Sin conexión con el servidor. Inténtalo de nuevo.";
    }
  }
  return "No se pudo generar el PDF. Inténtalo de nuevo.";
}
