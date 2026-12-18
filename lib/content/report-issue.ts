/** Right of reply: a prefilled GitHub issue. No email address anywhere. Works once the repo is public. */
export const ISSUE_REPO = "Vedu-2011/fair-notice";

export type IssueText = { title: string; body: string };

export function issueUrl({ title, body }: IssueText): string {
  const q = new URLSearchParams({ title, body });
  return `https://github.com/${ISSUE_REPO}/issues/new?${q.toString()}`;
}
