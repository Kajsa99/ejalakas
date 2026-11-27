import { NextResponse } from "next/server"

import { requireAdmin } from "@/lib/admin-auth"
import { removeAdminImage, uploadAdminImage } from "@/lib/admin-image-upload"
import { createClient } from "@/lib/supabase/server"

const isValidDate = (value: string) => {
  const parsedDate = new Date(`${value}T00:00:00.000Z`)
  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === value
  )
}

// Get all exhibition items
export async function GET() {
  const supabase = await createClient()
  const auth = await requireAdmin(supabase)
  if (!auth.ok) return auth.response

  const { data, error } = await supabase
    .from("exhibition")
    .select("id, name, description, start_date, end_date, location")
    .order("start_date", { ascending: false })
    .order("name", { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  const items = (data ?? []).map((item) => ({
    id: String(item.id),
    label: `${item.name} (${item.start_date} - ${item.end_date})`,
    values: {
      name: item.name,
      description: item.description,
      start_date: item.start_date,
      end_date: item.end_date,
      location: item.location,
    },
  }))

  return NextResponse.json({ items })
}

// Create a new exhibition item
export async function POST(request: Request) {
  const supabase = await createClient()
  const auth = await requireAdmin(supabase)
  if (!auth.ok) return auth.response

  const formData = await request.formData()
  const name = String(formData.get("name") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim()
  const startDate = String(formData.get("start_date") ?? "").trim()
  const endDate = String(formData.get("end_date") ?? "").trim()
  const location = String(formData.get("location") ?? "").trim()
  const file = formData.get("image")

  if (!name || !description || !startDate || !endDate || !location) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    )
  }

  if (!isValidDate(startDate) || !isValidDate(endDate) || startDate > endDate) {
    return NextResponse.json({ error: "Invalid date range" }, { status: 400 })
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing image file" }, { status: 400 })
  }

  let uploadedFilePath: string | null = null

  try {
    const upload = await uploadAdminImage(supabase, "exhibition", file)
    uploadedFilePath = upload.filePath

    const { data, error } = await supabase
      .from("exhibition")
      .insert({
        name,
        description,
        date: startDate,
        start_date: startDate,
        end_date: endDate,
        location,
        image: upload.publicUrl,
      })
      .select("id")
      .single()

    if (error) {
      await removeAdminImage(supabase, uploadedFilePath)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(
      { message: "Exhibition created", id: data.id },
      { status: 201 }
    )
  } catch (error) {
    await removeAdminImage(supabase, uploadedFilePath)
    const message = error instanceof Error ? error.message : "Upload failed"
    return NextResponse.json({ error: message }, { status: 400 })
  }
}

// Update an existing exhibition item
export async function PUT(request: Request) {
  const supabase = await createClient()
  const auth = await requireAdmin(supabase)
  if (!auth.ok) return auth.response

  const formData = await request.formData()
  const id = String(formData.get("id") ?? "").trim()
  const name = String(formData.get("name") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim()
  const startDate = String(formData.get("start_date") ?? "").trim()
  const endDate = String(formData.get("end_date") ?? "").trim()
  const location = String(formData.get("location") ?? "").trim()
  const file = formData.get("image")

  if (!id || !name || !description || !startDate || !endDate || !location) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    )
  }

  if (!isValidDate(startDate) || !isValidDate(endDate) || startDate > endDate) {
    return NextResponse.json({ error: "Invalid date range" }, { status: 400 })
  }

  let imageUrl: string | undefined
  if (file instanceof File && file.size > 0) {
    try {
      const upload = await uploadAdminImage(supabase, "exhibition", file)
      imageUrl = upload.publicUrl
    } catch (error) {
      const message = error instanceof Error ? error.message : "Upload failed"
      return NextResponse.json({ error: message }, { status: 400 })
    }
  }

  const updates: Record<string, unknown> = {
    name,
    description,
    date: startDate,
    start_date: startDate,
    end_date: endDate,
    location,
  }

  if (imageUrl) {
    updates.image = imageUrl
  }

  const { data, error } = await supabase
    .from("exhibition")
    .update(updates)
    .eq("id", id)
    .select("id, name, description, start_date, end_date, location")
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({
    message: "Exhibition updated",
    item: {
      id: String(data.id),
      label: `${data.name} (${data.start_date} - ${data.end_date})`,
      values: {
        name: data.name,
        description: data.description,
        start_date: data.start_date,
        end_date: data.end_date,
        location: data.location,
      },
    },
  })
}

// Delete an existing exhibition item
export async function DELETE(request: Request) {
  const supabase = await createClient()
  const auth = await requireAdmin(supabase)
  if (!auth.ok) return auth.response

  const formData = await request.formData()
  const id = String(formData.get("id") ?? "").trim()

  if (!id) {
    return NextResponse.json({ error: "Missing item id" }, { status: 400 })
  }

  const { data: existing, error: existingError } = await supabase
    .from("exhibition")
    .select("image")
    .eq("id", id)
    .single()

  if (existingError) {
    return NextResponse.json({ error: existingError.message }, { status: 400 })
  }

  const { error } = await supabase.from("exhibition").delete().eq("id", id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  const imageUrl = String(existing?.image ?? "")
  const splitToken = "/storage/v1/object/public/images/"
  const storagePath = imageUrl.includes(splitToken)
    ? imageUrl.split(splitToken)[1]
    : null
  await removeAdminImage(supabase, storagePath)

  return NextResponse.json({ message: "Exhibition deleted" })
}
