---
name: write-a-prd
description: "通过用户访谈、代码库探索和模块设计创建 PRD，并在完成后提交为 GitHub issue。当用户想要编写 PRD、创建产品需求文档或规划新功能时使用此技能。"
---

# Write a PRD

当用户想要创建 PRD 时会调用此技能。如果认为某些步骤不必要，可以跳过。

1. 请用户详细描述他们想要解决的问题，以及任何可能的解决方案想法。

2. 探索代码库，验证用户的断言并了解当前代码状态。

3. 不断向用户追问关于这个计划的每个方面的细节，直到达成共识。沿着设计树的每个分支逐一向下，解决决策之间的依赖关系。

4. 勾勒出需要构建或修改的主要模块，以完成实现。积极寻找可以提取深层模块的机会，这些模块可以独立测试。

**深层模块**（相对于浅层模块）是指在简单、可测试的接口中封装大量功能，且该接口很少变化的模块。

与用户确认这些模块是否符合他们的预期。与用户确认他们希望为哪些模块编写测试。

5. 一旦对问题和解决方案有了完整的理解，使用以下模板编写 PRD。PRD 应作为 GitHub issue 提交。

<prd-template>

## Problem Statement

用户面临的问题，从用户的角度出发。

## Solution

问题的解决方案，从用户的角度出发。

## User Stories

**详细的需求列表**。每个用户故事格式如下：

1. As an <actor>, I want a <feature>, so that <benefit>

<user-story-example>
1. As a mobile bank customer, I want to see balance on my accounts, so that I can make better informed decisions about my spending
</user-story-example>

用户故事列表应**极其详尽**，涵盖功能的各个方面。

## Implementation Decisions

已做出的实现决策列表，包括：

- 将要构建/修改的模块
- 将要修改的模块接口
- 开发者的技术澄清
- 架构决策
- Schema 变更
- API 契约
- 特定交互

**不要**包含具体文件路径或代码片段，它们可能很快就会过时。

## Testing Decisions

测试决策列表，包括：

- 什么是好测试的描述（只测试外部行为，不测试实现细节）
- 将要测试的模块
- 测试的先例（即代码库中类似类型的测试）

## Out of Scope

本 PRD 范围之外的事项描述。

## Further Notes

关于该功能的任何其他说明。

</prd-template>
