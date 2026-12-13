const MAX_IMAGE_EDGE = 1600
const MAX_UPLOAD_SIZE_BYTES = 3.5 * 1024 * 1024
const WEBP_QUALITIES = [0.82, 0.72, 0.62, 0.52]
const OUTPUT_FORMATS = [
  {
    mimeType: "image/webp",
    extension: "webp",
    qualities: WEBP_QUALITIES,
  },
  { mimeType: "image/png", extension: "png", qualities: [1] },
  {
    mimeType: "image/jpeg",
    extension: "jpg",
    qualities: WEBP_QUALITIES,
  },
] as const

export async function optimizeImageForUpload(file: File): Promise<File> {
  const isHeic =
    /^image\/hei[cf](?:-sequence)?$/i.test(file.type) ||
    /\.(?:heic|heif)$/i.test(file.name)
  if (!isHeic && file.size <= MAX_UPLOAD_SIZE_BYTES) return file

  const imageUrl = URL.createObjectURL(file)

  try {
    const image = new Image()
    image.decoding = "async"

    const imageLoaded = new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () =>
        reject(
          new Error(
            "Could not read this image on your device. Choose a JPEG, PNG, or WebP image."
          )
        )
    })
    image.src = imageUrl
    await imageLoaded

    const scale = Math.min(
      1,
      MAX_IMAGE_EDGE / Math.max(image.naturalWidth, image.naturalHeight)
    )
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))

    const context = canvas.getContext("2d")
    if (!context) {
      throw new Error("Could not prepare the selected image for upload.")
    }

    context.drawImage(image, 0, 0, canvas.width, canvas.height)

    for (const format of OUTPUT_FORMATS) {
      for (const quality of format.qualities) {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, format.mimeType, quality)
        )

        if (!blob || blob.type !== format.mimeType) break

        if (blob.size <= MAX_UPLOAD_SIZE_BYTES) {
          const baseName = file.name.replace(/\.[^.]+$/, "") || "image"
          return new File([blob], `${baseName}.${format.extension}`, {
            type: format.mimeType,
            lastModified: file.lastModified,
          })
        }
      }
    }

    throw new Error(
      "Your browser could not prepare this image for upload. Try a smaller JPEG, PNG, or WebP image."
    )
  } finally {
    URL.revokeObjectURL(imageUrl)
  }
}
