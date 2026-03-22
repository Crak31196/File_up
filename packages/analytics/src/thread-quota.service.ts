export function hasRemainingThreadQuota(limit: number, used: number): boolean {
  return limit === -1 || used < limit;
}
