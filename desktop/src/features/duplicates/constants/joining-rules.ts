import type { JoiningRule } from "@/types/bindings/duplicates"

interface JoiningRuleDetail {
  rule: JoiningRule
  code: string
  label: string
  hint: string
}

export const JOINING_RULES: JoiningRuleDetail[] = [
  {
    rule: "issue",
    code: "IN03",
    label: "Merge tasks with the same issue",
    hint: "An issue, its worktrees and its pull requests become one task.",
  },
  {
    rule: "branch",
    code: "IN04",
    label: "Merge tasks with the same branch",
    hint: "A worktree and a pull request with the same branch become one task.",
  },
]
