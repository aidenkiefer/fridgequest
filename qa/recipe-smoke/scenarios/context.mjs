// Shared pieces for scenarios: results, soft known-issue reporting.
export class KnownIssues {
  items = [];
  /**
   * Run a check for a product bug that is reported but not yet fixed. A failure
   * is recorded and does not fail the run. A pass is recorded too, so the
   * report says when the bug has been fixed and the entry can be dropped.
   */
  async check(id, summary, fn) {
    try {
      await fn();
      this.items.push({ id, summary, state: "now-passes" });
    } catch (error) {
      this.items.push({ id, summary, state: "known-failure", detail: String(error.message).split("\n")[0] });
    }
  }
}
