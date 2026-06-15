import { tool } from "@opencode-ai/plugin"

export default tool({
  description: "Verify generated code against GAO constraints (function length, naming convention, module coverage)",
  args: {
    dir: tool.schema.string().default("./src").describe("Source code directory to inspect"),
  },
  async execute(args) {
    const result = await Bun.$`gao verify ${args.dir} --format json`.text()
    return result
  },
})
