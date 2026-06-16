import type { Plugin, ToolContext } from "@opencode-ai/plugin"
import { tool } from "@opencode-ai/plugin"
import { execFile } from "node:child_process"
import { existsSync, resolve } from "node:path"

function gaoBin(projectDir: string): string {
  const local = resolve(projectDir, "node_modules/.bin/gao")
  if (existsSync(local)) return local
  return "gao"
}

const gaoPlan = tool({
  description: "Decompose a fuzzy goal into a structured module graph with constraints, generating an implementation prompt the AI can follow directly",
  args: {
    goal: tool.schema.string().describe("Natural language goal, e.g. 'implement JWT auth for API gateway'"),
  },
  async execute(args, ctx: ToolContext) {
    const bin = gaoBin(ctx.directory)
    return new Promise<string>((res, rej) => {
      const proc = execFile(
        bin,
        ["plan", args.goal],
        { cwd: ctx.directory, timeout: 15000, maxBuffer: 512 * 1024 },
        (err, stdout, stderr) => {
          if (err) {
            rej(new Error(stderr || err.message))
            return
          }
          res(stdout.trim())
        },
      )
      if (proc.stdin) proc.stdin.end()
    })
  },
})

export default (async () => {
  return {
    tool: {
      "gao-plan": gaoPlan,
    },
  }
}) satisfies Plugin
