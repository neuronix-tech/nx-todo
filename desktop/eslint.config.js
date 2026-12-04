import js from "@eslint/js"
import reactHooks from "eslint-plugin-react-hooks"
import tseslint from "typescript-eslint"

const noComments = {
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          context.report({
            loc: comment.loc,
            message: "Comments are not allowed. Make the code say it.",
          })
        }
      },
    }
  },
}

export default tseslint.config(
  { ignores: ["dist", "e2e/results", "src-tauri", "src/types/bindings", "src/components/ui"] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  reactHooks.configs.flat.recommended,
  {
    linterOptions: { noInlineConfig: true },
    plugins: { local: { rules: { "no-comments": noComments } } },
    rules: { "local/no-comments": "error" },
  }
)
