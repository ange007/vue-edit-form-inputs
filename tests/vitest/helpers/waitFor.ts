/** Polls `predicate` every `interval` ms until it is truthy; throws after `timeout` ms. For async components that load on first use. */
export async function waitFor(
  predicate: () => unknown,
  { timeout = 3000, interval = 20, message = 'waitFor: the condition did not become true' } = {}
): Promise<void> {
  const deadline = Date.now() + timeout;

  for (;;) {
    let result: unknown;

    try {
      result = predicate();
    } catch (error) {
      if (Date.now() >= deadline) {
        throw error;
      }
    }

    if (result) {
      return;
    }

    if (Date.now() >= deadline) {
      throw new Error(message);
    }

    await new Promise(resolve => setTimeout(resolve, interval));
  }
}
