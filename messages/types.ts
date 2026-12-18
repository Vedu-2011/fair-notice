// The English messages are the contract: every Spanish file must have exactly the same keys (checked by tsc and by
// tests/schema/messages.test.ts).
import type { en } from "./en";

export type Messages = typeof en;
