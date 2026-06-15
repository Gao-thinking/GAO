import { tool } from "@opencode-ai/plugin"

export default tool({
  description: "将模糊需求分解为结构化模块图+约束，生成 AI 可直接遵循的实现 prompt",
  args: {
    goal: tool.schema.string().describe("自然语言描述的目标，如 'implement JWT auth for API gateway'"),
  },
  async execute(args) {
    const result = await Bun.$`gao plan ${args.goal} | gao graph | gao prompt`.text()
    return result
  },
})
