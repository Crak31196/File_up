export function summarizeUsage(events: Array<{ metric: string; value: number }>) {
  return events.reduce<Record<string, number>>((accumulator, event) => {
    accumulator[event.metric] = (accumulator[event.metric] ?? 0) + event.value;
    return accumulator;
  }, {});
}
