import { FORMAT_SHORT_DATE } from "@/consts/date";
import dayjs from "dayjs";

const FORMAT_DECLARATION_LONG_DATE = "D MMMM YYYY";

function formatDeclarationDate(
  date: string | null | undefined,
  format: string
) {
  if (!date) return "";

  const djsDate = dayjs(date);

  return djsDate.isValid() ? djsDate.format(format) : "";
}

// "12 March 2026", used where the design spells out the month.
function formatDeclarationLongDate(date?: string | null) {
  return formatDeclarationDate(date, FORMAT_DECLARATION_LONG_DATE);
}

// "12 Mar 2026", used in chips and the validation checklist.
function formatDeclarationShortDate(date?: string | null) {
  return formatDeclarationDate(date, FORMAT_SHORT_DATE);
}

export { formatDeclarationLongDate, formatDeclarationShortDate };
