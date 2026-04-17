export function formatBackendDateToSast(value: string | null | undefined): string {
  if (!value) {
    return '-';
  }

  const [datePart, timePartWithMs] = value.split('T');

  if (!datePart || !timePartWithMs) {
    return value;
  }

  const [year, month, day] = datePart.split('-').map(Number);

  const timePart = timePartWithMs.split('.')[0];
  const [hours, minutes, seconds] = timePart.split(':').map(Number);

  const date = new Date(year, month - 1, day, hours, minutes, seconds);
  date.setHours(date.getHours() + 2);

  return date.toLocaleString('en-ZA', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}