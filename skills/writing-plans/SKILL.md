---
name: writing-plans
description: "将需求设计方案拆解为极细颗粒度执行计划的 Skill。在你有了一份设计规范或需求文档后、实施代码之前使用此技能。"
---

# Writing Plans

## 概述

编写全面的实施计划，假设工程师对代码库没有任何上下文了解，但对工具集或问题领域品味可疑。记录他们需要知道的一切：每个任务需要修改哪些文件、代码、测试、需要查阅的文档，以及如何测试。把整个计划拆解为可消化的小任务。DRY。YAGNI。TDD。频繁提交。

假设他们是一个有能力的开发者，但对我们的工具集或问题领域几乎一无所知。假设他们不太擅长好的测试设计。

**开头声明：** "我正在使用 writing-plans 技能来创建实施计划。"

**背景：** 这应该在专门的工作树中运行（由 brainstorming 技能创建）。

**计划保存到：** `docs/superpowers/plans/YYYY-MM-DD-<feature-name>.md`
- （用户对文档位置的偏好优先于此默认路径）

## 范围检查

如果规范涵盖多个独立子系统，它应该在 brainstorming 阶段被分解为子项目规范。如果没有，建议将其分解为单独的计划——每个子系统一个。每个计划都应该独立产生可工作、可测试的软件。

## 文件结构

在定义任务之前，先规划哪些文件将被创建或修改，以及每个文件的职责。这是分解决策最终确定的地方。

- 设计单元具有清晰的边界和良好定义的接口。每个文件应该有一个明确的职责。
- 你能最佳地推理可以 hold 住范围的代码，当文件专注时你的编辑也更可靠。相对于做太多事的大文件，更倾向于更小、更专注的文件。
- 一起变更的文件应该放在一起。按职责拆分，而不是按技术层拆分。
- 在现有代码库中，遵循已建立的模式。如果代码库使用大文件，不要单方面重组——但如果你要修改的文件变得笨重，在计划中包含拆分是合理的。

这个结构决定了任务分解。每个任务应该产生可以独立理解的独立变更。

## 极细颗粒度任务

**每一步是一个操作（2-5 分钟）：**
- "编写失败的测试" — 步骤
- "运行它确保它失败" — 步骤
- "编写最少的代码让测试通过" — 步骤
- "运行测试确保它们通过" — 步骤
- "提交" — 步骤

## 计划文档头部

**每个计划必须以此头部开始：**

```markdown
# [功能名称] 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** [一句话描述要构建什么]

**Architecture:** [2-3 句话描述方法]

**Tech Stack:** [关键技术/库]

---
```

## 任务结构

````markdown
### Task N: [组件名称]

**Files:**
- Create: `exact/path/to/file.py`
- Modify: `exact/path/to/existing.py:123-145`
- Test: `tests/exact/path/to/test.py`

- [ ] **Step 1: 编写失败的测试**

```python
def test_specific_behavior():
    result = function(input)
    assert result == expected
```

- [ ] **Step 2: 运行测试确认它失败**

Run: `pytest tests/path/test.py::test_name -v`
Expected: FAIL with "function not defined"

- [ ] **Step 3: 编写最少的实现**

```python
def function(input):
    return expected
```

- [ ] **Step 4: 运行测试确认它通过**

Run: `pytest tests/path/test.py::test_name -v`
Expected: PASS

- [ ] **Step 5: 提交**

```bash
git add tests/path/test.py src/path/file.py
git commit -m "feat: add specific feature"
```
````

## 无占位符

每个步骤必须包含工程师需要的实际内容。这些是**计划失败**——永远不要写：
- "TBD"、"TODO"、"稍后实现"、"填写细节"
- "添加适当的错误处理" / "添加验证" / "处理边缘情况"
- "为上述内容编写测试"（没有实际测试代码）
- "类似于任务 N"（重复代码——工程师可能不按顺序阅读任务）
- 描述要做什么但不展示如何做的步骤（代码步骤必须有代码块）
- 引用任何任务中未定义的类型、函数或方法

## 记住
- 始终使用精确的文件路径
- 每一步都要有完整的代码——如果步骤修改了代码，就展示代码
- 带有预期输出的精确命令
- DRY, YAGNI, TDD, 频繁提交

## 自检

写完完整计划后，用全新的眼光审视规范，检查计划是否符合规范。这是你自己运行的检查清单——不是子代理调度。

**1. 规范覆盖：** 快速浏览规范中的每个部分/需求。你能指出实现它的任务吗？列出任何缺口。

**2. 占位符扫描：** 在你的计划中搜索危险信号——上面"无占位符"部分中的任何模式。修复它们。

**3. 类型一致性：** 你在后续任务中使用的类型、方法签名和属性名称与前面任务中定义的一致吗？任务 3 中叫 `clearLayers()` 但任务 7 中叫 `clearFullLayers()` 就是一个 bug。

如果发现问题，内联修复。不需要重新审查——修复了就继续。如果发现规范要求没有对应的任务，就添加任务。

## 执行交接

保存计划后，提供执行选择：

**"计划已完成并保存到 `docs/superpowers/plans/<filename>.md`。两个执行选项：**

**1. 子代理驱动（推荐）** - 我为每个任务调度一个全新的子代理，任务之间进行审查，快速迭代

**2. 内联执行** - 在此会话中使用 executing-plans 执行任务，带检查点的批量执行

**选择哪种方式？"**

**如果选择子代理驱动：**
- **必需子技能：** 使用 superpowers:subagent-driven-development
- 每个任务一个全新子代理 + 两阶段审查

**如果选择内联执行：**
- **必需子技能：** 使用 superpowers:executing-plans
- 带审查检查点的批量执行
