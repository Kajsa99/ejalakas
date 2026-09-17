"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { parseCourseSignUpMessage } from "@/lib/course-sign-up-message"

export interface InboxMessage {
  id: string
  name: string
  email: string
  phone: string | null
  art_id: string | null
  art_name: string | null
  course_id: string | null
  course_name: string | null
  message: string
  created_at: string
  read_at: string | null
}

function formatMessageDate(isoDate: string) {
  return new Date(isoDate).toLocaleString("sv-SE", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

function ContactField({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="text-base text-foreground">{children}</dd>
    </div>
  )
}

export function InboxMessageCard({
  message,
  onReadChange,
  onDelete,
}: {
  message: InboxMessage
  onReadChange: (id: string, read: boolean) => Promise<void>
  onDelete: (id: string) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const courseDetails = message.course_id
    ? parseCourseSignUpMessage(message.message)
    : null
  const userMessage = message.course_id
    ? courseDetails?.userMessage
    : message.message.trim() || null
  const title = message.art_name ?? message.course_name ?? "Fråga"
  const isRead = Boolean(message.read_at)

  const openDetails = () => {
    setOpen(true)
    if (!isRead) void onReadChange(message.id, true)
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await onDelete(message.id)
      setOpen(false)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openDetails}
        className="block w-full rounded-lg border bg-card p-4 text-left shadow-sm transition-colors hover:bg-muted/30 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <h3 className="truncate font-semibold">{title}</h3>
              <Badge variant={isRead ? "secondary" : "default"}>
                {isRead ? "Läst" : "Oläst"}
              </Badge>
            </div>
            <p className="truncate text-sm text-muted-foreground">
              {message.name} · {message.email}
            </p>
          </div>
          <time
            dateTime={message.created_at}
            className="shrink-0 text-xs text-muted-foreground"
          >
            {formatMessageDate(message.created_at)}
          </time>
        </div>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-2 pr-6">
              <DialogTitle>{title}</DialogTitle>
              <Badge variant={isRead ? "secondary" : "default"}>
                {isRead ? "Läst" : "Oläst"}
              </Badge>
            </div>
            <DialogDescription>
              {message.name} · {formatMessageDate(message.created_at)}
            </DialogDescription>
          </DialogHeader>

          <article className="space-y-5 text-sm">
            <dl className="grid gap-3 sm:grid-cols-2">
              <ContactField label="E-post">
                <a
                  href={`mailto:${message.email}`}
                  className="break-all text-primary underline-offset-4 hover:underline"
                >
                  {message.email}
                </a>
              </ContactField>
              {message.phone ? (
                <ContactField label="Telefon">
                  <a
                    href={`tel:${message.phone.replace(/\s/g, "")}`}
                    className="hover:underline"
                  >
                    {message.phone}
                  </a>
                </ContactField>
              ) : null}
            </dl>

            {courseDetails?.participantCount != null ? (
              <p>
                <span className="font-medium text-muted-foreground">
                  Antal deltagare:
                </span>{" "}
                {courseDetails.participantCount}
              </p>
            ) : null}
            <div>
              <p className="mb-2 font-medium text-muted-foreground">
                Meddelande
              </p>
              <p className="leading-relaxed whitespace-pre-wrap">
                {userMessage ?? "-"}
              </p>
            </div>
          </article>

          <DialogFooter className="sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              className="text-destructive hover:text-destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              <Trash2 />
              {isDeleting ? "Tar bort..." : "Ta bort"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void onReadChange(message.id, !isRead)}
            >
              Markera som {isRead ? "oläst" : "läst"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
