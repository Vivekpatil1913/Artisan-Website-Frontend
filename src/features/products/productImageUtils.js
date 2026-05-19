const MAX_IMAGE_BYTES = 2 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export async function readImageFilesAsDataUrls(fileList) {
  const files = Array.from(fileList || [])
  const results = []

  for (const file of files) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error(`${file.name}: only JPG, PNG, or WebP allowed`)
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error(`${file.name}: max size is 2MB`)
    }
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(new Error(`Failed to read ${file.name}`))
      reader.readAsDataURL(file)
    })
    results.push(dataUrl)
  }

  return results
}
