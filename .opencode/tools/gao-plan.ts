import { tool } from "@opencode-ai/plugin"

export default tool({
  description: "Decompose a fuzzy goal into a structured module graph with constraints, generating an implementation prompt the AI can follow directly",
  args: {
    goal: tool.schema.string().describe("Natural language goal, e.g. 'implement JWT auth for API gateway'"),
  },
  async execute(args) {
    const result = await Bun.$`gao plan ${args.goal} | gao graph | gao prompt`.text()
    return result
  },
})
