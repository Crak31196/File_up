export function assertOwner(resourceOwnerId: string, actorId: string): void {
  if (resourceOwnerId !== actorId) {
    throw new Error('Forbidden');
  }
}
