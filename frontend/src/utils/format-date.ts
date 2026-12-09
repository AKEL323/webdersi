
// Backend tarihini HTML date input biçimine dönüştürür.
// 15-10-2026 -> 2026-10-15
export function apiDateToInputValue(apiDate: string): string {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(apiDate);

  if (!match) {
    return "";
  }

  const [, day, month, year] = match;

  const date = new Date(
    Date.UTC(Number(year), Number(month) - 1, Number(day))
  );

  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() !== Number(month) - 1 ||
    date.getUTCDate() !== Number(day)
  ) {
    return "";
  }

  return `${year}-${month}-${day}`;
}

// HTML date input değerini backend biçimine dönüştürür.
// 2026-10-15 -> 15-10-2026
export function inputDateToApiValue(inputDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(inputDate);

  if (!match) {
    return "";
  }

  const [, year, month, day] = match;

  const date = new Date(
    Date.UTC(Number(year), Number(month) - 1, Number(day))
  );

  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() !== Number(month) - 1 ||
    date.getUTCDate() !== Number(day)
  ) {
    return "";
  }

  return `${day}-${month}-${year}`;
}

// Backend tarihini ekranda okunabilir biçimde gösterir.
export function formatDate(apiDate: string): string {
  const inputDate = apiDateToInputValue(apiDate);

  if (!inputDate) {
    return apiDate;
  }

  const [year, month, day] = inputDate.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(
    "tr-TR",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }
  );
}
