/*
 * Section setups (SplitText, initial states, ScrollTriggers) run one per task
 * in the order they were queued, which is the order the sections appear on
 * the page. That order matters: a ScrollTrigger must be created after any
 * section above it that makes itself taller. Until its setup runs a section keeps its
 * server-rendered state.
 */
const queue: (() => void)[] = [];
let channel: MessageChannel | null = null;
let pumping = false;

function pump() {
  const job = queue.shift();
  if (!job) {
    pumping = false;
    return;
  }
  // post first, so a throwing setup cannot stall the sections after it
  channel!.port2.postMessage(null);
  job();
}

/** Queue `job`; returns a function that cancels it if it has not run yet. */
export function inOrder(job: () => void) {
  queue.push(job);
  if (!pumping) {
    pumping = true;
    channel ??= new MessageChannel();
    channel.port1.onmessage = pump;
    channel.port2.postMessage(null);
  }
  return () => {
    const i = queue.indexOf(job);
    if (i >= 0) queue.splice(i, 1);
  };
}
