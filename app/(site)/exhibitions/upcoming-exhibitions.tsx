"use client"

import { createClient } from "@/lib/supabase/client"
import { CalendarIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import {
  formatExhibitionDateRange,
  getLocalDateString,
  isExhibitionActive,
} from "@/lib/exhibition-utils"

interface Exhibition {
  id: number
  name: string
  start_date: string
  end_date: string
  description: string
  image: string
}

export default function UpcomingExhibitions() {
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchExhibitions = async () => {
      const supabase = await createClient()
      const { data } = await supabase
        .from("exhibition")
        .select("*")
        .order("start_date", { ascending: true })

      setExhibitions(data ?? [])
      setIsLoading(false)
    }

    fetchExhibitions()
  }, [])

  const upcomingExhibitions = useMemo(() => {
    const today = getLocalDateString()
    return exhibitions.filter((exhibition) => {
      return isExhibitionActive(exhibition.end_date, today)
    })
  }, [exhibitions])

  if (isLoading) {
    return (
      <div className="w-full max-w-6xl text-sm text-muted-foreground">
        Laddar aktiva utställningar...
      </div>
    )
  }

  if (upcomingExhibitions.length === 0) {
    return null
  }

  return (
    <section className="flex w-full flex-col gap-8">
      <div className="border-b border-foreground/20 pb-4">
        <p className="eyebrow text-foreground">På gång</p>
        <h2 className="mt-3 font-heading text-4xl leading-none md:text-5xl">
          Pågående och kommande utställningar
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {upcomingExhibitions.map((exhibition) => (
          <article
            key={exhibition.id}
            className="group flex h-full flex-col border-b border-foreground/20 pb-8"
          >
            <div className="relative overflow-hidden">
              <Image
                src={exhibition.image}
                alt={exhibition.name}
                width={600}
                height={400}
                className="aspect-4/3 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col gap-4 pt-5">
              <h3 className="font-heading text-3xl leading-tight">
                {exhibition.name}
              </h3>
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarIcon className="size-4" />
                {formatExhibitionDateRange(
                  exhibition.start_date,
                  exhibition.end_date
                )}
              </p>
              <p className="merriweather-long-text line-clamp-4 text-base leading-relaxed text-muted-foreground">
                {exhibition.description}
              </p>
              <Link
                href={`/exhibitions/${exhibition.id}`}
                className="artwork-details-link mt-auto pt-4 text-base"
              >
                Se detaljer
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
