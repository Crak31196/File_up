import { runDailyUsageReset } from './schedulers/daily-usage-reset';

async function main(): Promise<void> {
  await runDailyUsageReset();
}

void main();
