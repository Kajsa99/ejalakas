// import BuyArtForm from "./buy-art-form"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { Suspense } from "react"

export default async function BuyArtPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<BuyArtFallback />}>
      <BuyArtContent params={params} />
    </Suspense>
  )
}

async function BuyArtContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: artwork } = await supabase
    .from("art")
    .select("name")
    .eq("id", id)
    .single()

  if (!artwork) {
    notFound()
  }

  return (
    <div className="site-page">
      <div className="w-full max-w-3xl">
        <Link
          href="/art"
          className="eyebrow inline-flex w-fit items-center gap-2 text-foreground hover:underline"
        >
          <ArrowLeftIcon className="size-4" />
          Tillbaka
        </Link>
        <p className="eyebrow mt-10 text-foreground">E. Jalakas / Konst</p>
        <h1 className="page-heading mt-3">Köp tavla: {artwork.name}</h1>
      </div>

      <section className="mt-10 w-full max-w-3xl border-y border-foreground/20 py-8">
        <h2 className="font-heading text-3xl">Så går köpet till</h2>
        <ol className="mt-5 list-inside list-decimal space-y-3 font-serif text-base leading-relaxed text-foreground/75">
          <li>Mejla mig tavlans namn för att köpa den.</li>
          <li>Jag skickar information om betalning och leverans.</li>
          <li>Du kan betala med Swish eller banköverföring.</li>
        </ol>
      </section>

      <section className="w-full max-w-3xl py-8">
        <p className="eyebrow text-foreground">Kontakt</p>
        <h2 className="mt-3 font-heading text-3xl">Skicka ett mejl till:</h2>
        <Link
          href="mailto:jalakasart@gmail.com"
          className="mt-2 inline-block text-primary hover:underline"
        >
          jalakasart@gmail.com
        </Link>
      </section>
      {/* <BuyArtForm artworkId={Number(id)} /> */}
    </div>
  )
}

function BuyArtFallback() {
  return (
    <div className="my-10 min-h-screen p-6 text-sm text-muted-foreground">
      Laddar köpinformation...
    </div>
  )
}
