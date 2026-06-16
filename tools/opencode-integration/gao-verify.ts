import type { Plugin, ToolContext } from "@opencode-ai/plugin"
import { tool } from "@opencode-ai/plugin"
import { execFile } from "node:child_process"
import { existsSync, resolve } from "node:path"

function gaoBin(projectDir: string): string {
  const local = resolve(projectDir, "node_modules/.bin/gao")
  if (existsSync(local)) return local
  return "gao"
}

const gaoVerify = tool({
  description: "Verify generated code against GAO constraints (function length, naming convention, module coverage, import cycles, dep depth, exports)",
  args: {
    dir: tool.schema.string().default("./src").describe("Source code directory to inspect"),
  },
  async execute(args, ctx: ToolContext) {
    const bin = gaoBin(ctx.directory)
    return new Promise<string>((res, rej) => {
      execFile(
        bin,
        ["verify", args.dir, "--format", "json"],
        { cwd: ctx.directory, timeout: 15000, maxBuffer: 512 * 1024 },
        (err, stdout, stderr) => {
          if (err) {
            rej(new Error(stderr || err.message))
            return
          }
          res(stdout.trim())
        },
      )
    })
  },
})

export default (async () => {
  return {
    tool: {
      "gao-verify": gaoVerify,
    },
  }
}) satisfies Plugin
