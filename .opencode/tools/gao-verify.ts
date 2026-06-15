import { tool } from "@opencode-ai/plugin"

export default tool({
  description: "验证已生成的代码是否符合 GAO 约束（函数长度、命名规范、模块完整性）",
  args: {
    dir: tool.schema.string().default("./src").describe("待检查的源代码目录"),
  },
  async execute(args) {
    const result = await Bun.$`gao verify ${args.dir} --format json`.text()
    return result
  },
})
