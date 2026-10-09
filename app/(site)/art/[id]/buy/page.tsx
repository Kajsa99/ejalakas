import BuyArtForm from "./buy-art-form"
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
    <div className="my-10 min-h-screen p-6">
      <div className="mx-auto flex w-full max-w-2xl flex-col">
        <Link
          href="/art"
          className="text-md mb-6 flex w-fit flex-row items-center gap-2 text-foreground/80 hover:underline"
        >
          <ArrowLeftIcon className="size-4" />
          Tillbaka
        </Link>
        <div className="flex w-full flex-col items-center gap-6 p-6 dark:bg-zinc-900">
          <div className="mx-6 text-center">
            <h2 className="my-4 text-2xl font-bold">
              Köp tavla: {artwork.name}
            </h2>
            <div className="space-y-4 pb-4 text-center">
              <h2 className="text-md my-4 font-bold">Köpvillkor</h2>
              <ol className="list-inside space-y-4 text-left text-sm leading-loose">
                <li>
                  För att köpa en tavla skickar du först en förfrågan via
                  formuläret eller kontaktar mig via mejl.
                </li>
                <li>
                  Jag återkommer med betalningsinformation och
                  leveransalternativ.
                </li>
                <li>Betalningar sker via Swish eller banköverföring.</li>
              </ol>
            </div>
            <div className="flex w-full flex-col gap-2 py-4">
              <p className="text-md">Kontakta mig på</p>
              <Link
                href="mailto:jalakasart@gmail.com"
                className="text-primary hover:underline"
              >
                jalakasart@gmail.com
              </Link>
              <p className="text-sm">
                Eller fyll i formuläret nedan och jag återkommer så snart som
                möjligt.
              </p>
            </div>
          </div>
          <div className="w-full">
            <BuyArtForm artworkId={Number(id)} />
          </div>
        </div>
      </div>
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
