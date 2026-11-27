export const getLocalDateString = (date = new Date()) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

const isValidDate = (dateString: string) => {
  const date = new Date(`${dateString}T00:00:00.000Z`)
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === dateString
  )
}

export const isExhibitionActive = (
  endDate: string,
  today = getLocalDateString()
) => isValidDate(endDate) && endDate >= today

export const hasExhibitionEnded = (
  endDate: string,
  today = getLocalDateString()
) => isValidDate(endDate) && endDate < today

export const formatExhibitionDateRange = (
  startDate: string,
  endDate: string
) => {
  const formatDate = (dateString: string) => {
    const date = new Date(`${dateString}T12:00:00`)

    if (Number.isNaN(date.getTime())) {
      return dateString
    }

    const month = date.toLocaleString("sv-SE", { month: "long" })
    return `${date.getDate()} ${month} ${date.getFullYear()}`
  }

  const formattedStartDate = formatDate(startDate)
  if (startDate === endDate) return formattedStartDate

  return `${formattedStartDate} - ${formatDate(endDate)}`
}