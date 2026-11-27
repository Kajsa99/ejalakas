import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { Suspense } from "react"

import { createClient } from "@/lib/supabase/server"

import { isUpcomingCourse } from "../../course-utils"
// import CourseSignUpForm from "./course-sign-up-form"

export default function CourseSignUpPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<CourseSignUpFallback />}>
      <CourseSignUpContent params={params} />
    </Suspense>
  )
}

async function CourseSignUpContent({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const courseId = Number(id)

  if (!Number.isFinite(courseId)) {
    notFound()
  }

  const supabase = await createClient()

  const { data: course } = await supabase
    .from("course")
    .select("id, name, date, location")
    .eq("id", courseId)
    .single()

  if (!course) {
    notFound()
  }

  if (!isUpcomingCourse(course.date)) {
    notFound()
  }

  return (
    <div className="site-page">
      <div className="mb-10">
        <Link
          href="/courses"
          className="eyebrow inline-flex w-fit items-center gap-2 text-foreground hover:underline"
        >
          <ArrowLeftIcon className="size-4" />
          Tillbaka
        </Link>
      </div>
      <div className="site-intro">
        <div className="max-w-3xl">
          <p className="eyebrow mb-4 text-foreground">E. Jalakas / Kurs</p>
          <h1 className="page-heading">Kursanmälan</h1>
          <p className="mt-5 font-heading text-3xl leading-tight md:text-4xl">
            {course.name}
          </p>
          <div className="site-intro-copy mt-6 space-y-1">
            <p>Datum: {new Date(course.date).toLocaleDateString("sv-SE")}</p>
            <p>Plats: {course.location}</p>
          </div>
        </div>
      </div>
      <section className="w-full max-w-3xl border-y border-foreground/20 py-8">
        <p className="eyebrow text-foreground">Anmälan</p>
        <h2 className="mt-3 font-heading text-3xl">Anmäl dig via mejl</h2>
        <p className="mt-3 font-serif text-base leading-relaxed text-foreground/75">
          Skriv kursens namn, hur många personer du vill anmäla och skicka det
          till mejladressen nedan. Jag återkommer med betalningsinformation:
        </p>
        <Link
          href="mailto:jalakasart@gmail.com"
          className="mt-2 inline-block text-primary hover:underline"
        >
          jalakasart@gmail.com
        </Link>
        {/* <CourseSignUpForm courseId={course.id} /> */}
      </section>
    </div>
  )
}

function CourseSignUpFallback() {
  return (
    <div className="site-page text-sm text-muted-foreground">
      Laddar kursinformation...
    </div>
  )
}
