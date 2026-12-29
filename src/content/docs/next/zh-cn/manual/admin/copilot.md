---
title: Copilot 助手
keywords: [Nacos Copilot, 模型连接, 连接选择, apiKey 迁移, providerId]
description: 配置 Nacos Copilot 模型连接，选择控制台助手使用的连接，并从已废弃的 apiKey 配置迁移。
sidebar:
  order: 15
---

# Copilot 助手

Nacos Copilot 是控制台侧的 AI 助手，提供 Prompt 调试与优化、Skill 生成与优化等能力。每个请求都由一个**模型连接**提供服务，连接描述提供方、模型和凭据。

本文介绍连接配置、连接选择、凭据处理，以及从已废弃的 `apiKey`/`model` 配置迁移的方法。

## 1. 启用条件

Copilot 在控制台部署中默认启用。`nacos.deployment.type=server` 时不会加载该模块。可显式设置 `nacos.copilot.enabled=false` 关闭。

每个请求都需要一个可运行的连接：声明已启用、字段合法且凭据可用。没有任何连接满足条件时，请求会返回配置错误，而不是静默回退。控制台设置页会显示当前用于服务请求的连接。

## 2. 定义连接

连接在部署配置中通过 `nacos.copilot.connections.<name>` 前缀声明：

```properties
nacos.copilot.connections.prodqwen.providerId=dashscope
nacos.copilot.connections.prodqwen.model=qwen-max
nacos.copilot.connections.prodqwen.apiKey=<api-key>
nacos.copilot.connections.prodqwen.displayName=Production Qwen
nacos.copilot.selectedConnection=prodqwen
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `providerId` | 是 | 由 Copilot 模型解析器识别的提供方标识，例如 `dashscope`。 |
| `model` | 是 | 提供方支持的模型标识。 |
| `apiKey` | 否 | 调用提供方使用的凭据。 |
| `baseUrl` | 否 | 自定义接入地址。声明时只检查其是否为带 scheme 与 host 的 URI；HTTPS、公网地址和 allowlist 规则在发送请求时校验。 |
| `endpointPath` | 否 | 追加到解析后地址的路径。 |
| `displayName` | 否 | 控制台展示名，默认为连接名。 |
| `enabled` | 否 | 连接是否可被路由，默认 `true`。 |
| `stream` | 否 | 传给模型客户端的流式偏好。 |
| `enableThinking` | 否 | 传给模型客户端的 thinking 模式偏好。 |
| `options` | 否 | 提供方特有参数。 |

### 2.1 连接 ID

连接 ID 直接来自 `nacos.copilot.connections.<name>` 中的单个 `<name>` 配置键元素，不是 UUID，也不需要额外的 ID 配置项。去除首尾空白后，声明名仅接受 ASCII 字母、数字、`-` 和 `_`，且至少包含一个字母或数字；点号、内部空白和非 ASCII 字符不合法。后端共享的 `CopilotConnectionIdUtil` 统一执行归一化：去除首尾空白，按 `Locale.ROOT` 转小写，再移除 `-` 与 `_`。所得 canonical ID 只含小写 ASCII 字母和数字；`Prod-Qwen`、`prod-qwen`、`prod_qwen` 与 `prodqwen` 是同一个连接，ID 均为 `prodqwen`。建议配置键和选择值直接使用 canonical ID，并通过独立的 `displayName` 设置易读的展示名。

归一化用于后端的连接合并、查找、路由与选择，以及 API 的身份字段；UI 提交后端返回的连接 ID，不自行推导。该规则只作用于连接身份，不改变 `model`、`apiKey`、`providerId`、URL 或 `options` 的取值。多连接 ID 尚未发布，因此不提供旧拼写别名或 ID 迁移机制。

**同一 `DEPLOYMENT` 读取器内**，同一 canonical ID 的各字段按 Spring 属性源优先级合并：JVM 系统属性 > 环境变量 > 配置文件。高优先级的显式空值会阻断更低优先级取值。这与**不同读取器之间**的规则不同：部署连接按 canonical ID 整体替换低优先级来源的同 ID 连接，不继承其字段。同一属性源内以多种拼写声明同一字段，并不形成独立的优先级层；请避免这种重复声明。

| 声明示例 | 结果 |
| --- | --- |
| `Prod-Qwen`、`prod-qwen`、`prod_qwen`、`prodqwen` | 大小写和标点差异归一化为同一个 ID `prodqwen`，不是四个连接。 |
| 文件声明 `prodqwen.model=qwen-max` 和 `prodqwen.apiKey=<key>`，环境变量声明 `NACOS_COPILOT_CONNECTIONS_PRODQWEN_MODEL=qwen-turbo` | 一个 `prodqwen` 连接；环境变量覆盖模型，文件中的密钥保留。文件键均省略了共同前缀 `nacos.copilot.connections.`。 |
| `a-bc` 与 `ab-c` | 均归一化为 `abc`，发生 ID 碰撞，不能作为独立连接共存。 |
| `prodqwen` 与 `backupqwen` | canonical ID 不同，可作为两个独立连接共存。 |

更新同一连接的模型或密钥时保持 ID 不变；新增独立连接必须使用不同的 canonical ID。真正重命名为另一 canonical ID 时，需要同步更新选择并移除旧声明；删除配置项及环境变量变更仍遵循[第 4 节的重启规则](#4-配置优先级与刷新)，不是自动迁移。

### 2.2 环境变量配置

Spring 的环境变量拼写规则是：点号替换为下划线，移除连字符，再转大写。建议使用仅含小写字母和数字的 canonical ID，例如 `prodqwen`。以下配置可仅通过环境变量声明连接，无需配置文件：

```text
NACOS_COPILOT_CONNECTIONS_PRODQWEN_PROVIDERID=dashscope
NACOS_COPILOT_CONNECTIONS_PRODQWEN_MODEL=qwen-turbo
NACOS_COPILOT_CONNECTIONS_PRODQWEN_APIKEY=<key>
NACOS_COPILOT_SELECTEDCONNECTION=prodqwen
```

连接字段使用 `NACOS_COPILOT_CONNECTIONS_PRODQWEN_` 前缀；`apiKey` 的 `APIKEY` 与 `API_KEY` 两种写法都能绑定，建议统一用 canonical 的 `APIKEY`。选择是独立的全局配置项 `NACOS_COPILOT_SELECTEDCONNECTION`。

`NACOS_COPILOT_CONNECTIONS_PROD_QWEN_*` 在环境变量枚举中对应路径 `prod.qwen`，不是单个连接名 `prod-qwen`。它可以覆盖配置文件中已知的 `prod-qwen` 前缀，但不推荐用于仅靠环境变量声明连接。后端不会拼接路径元素或猜测连接名；请使用上面的 `PRODQWEN` 写法。

### 2.3 校验

每个声明会在加载期校验：`providerId` 与 `model` 必填，显式 `baseUrl` 必须是带 scheme 与 host 的 URI。除此之外不做探测——不解析提供方前缀、不使用凭据、不构建客户端。名称合法但校验失败的声明会标记为 `configValid=false` 并附带 `invalidReason`，仍然可见；名称不符合第 2.1 节语法的声明在进入校验前即被跳过，不会出现在连接表中。连接被禁用、缺少凭据或提供方不可达仍属于合法声明，在发送请求时才处理。

## 3. 选择与回退

Copilot 按以下顺序尝试候选连接：

1. `nacos.copilot.selectedConnection` 指定的连接；
2. 否则按连接表顺序遍历部署侧连接；
3. 否则 legacy 连接。

只有已启用、声明合法且凭据可用的候选才会被采用。某个候选无法构建时，Copilot 会在尚未发送任何内容前转向下一个；请求一旦发出，不会改由其他连接重试。连接按优先级、再按名称排序，因此平局结果确定，部署侧连接优先于 legacy 连接。指定的连接不存在、被禁用、声明非法或无法运行时会被跳过，并在刷新时输出告警。当 `nacos.copilot.enabled=false` 关闭 Copilot 时不路由任何连接：页面显示当前没有生效连接，API 返回 `null` 的 `activeConnection`，连接列表仍会展示。

## 4. 配置优先级与刷新

每次刷新各读取一次三路输入：当前 `nacos.copilot.*` 运行时部署配置、原始 `copilot-config.json` 与纯内置默认值。全局字段按部署声明、已存值、默认值的优先级解析。缺失字段继承；字符串声明为 `null`、空串或纯空白表示清除，并阻断更低来源。已存 JSON `null` 清除声明在保存其他字段时仍保留；`false` 与 `0` 是实值。部署连接整体替换同名低优先级定义；通过通用配置接口写入连接字段不会覆盖部署连接。空白 `nacos.copilot.selectedConnection` 清除生效选择，但不改变已存选择。

merged 部署中，新增或修改运行时配置项无需重启即可刷新 Copilot。[控制台写入开关](#61-临时兼容控制台写入)仅在启动时读取，在 merged 部署中也不例外。**删除部署配置项必须重启**：底层监听器在运行中仍保留被删除的键。纯控制台部署不监听配置文件，任何文件变更都需要重启；环境变量变更同样需要重启。删除部署选择后，已存选择要等重启才会生效。

刷新只作用于当前节点。在一个控制台保存不会隐式刷新其他控制台。各节点应保持相同的 provider 依赖和连接配置，并对齐存储服务地址、命名空间及读写权限；共享存储不等于运行快照同步。

**升级影响：**部署配置中的空白占位值现在表示清除，不再继承已存设置；旧连接凭据优先级改为部署、已存、环境变量。升级前请检查已有占位值与凭据。

**迁移说明：**Nacos 3.4.0 是首个使用新连接状态字段的版本：`connections[].available` 改为 `connections[].configValid`，`connections[].unavailableReason` 改为 `connections[].invalidReason`。控制台 UI、API 客户端和自定义集成需要与服务端一起升级；旧客户端检查 `connection.available !== false` 时会把缺失字段当作成功，即使服务端返回 `configValid: false`。新字段仅用于配置诊断，声明合法不代表模型调用一定成功。

## 5. 控制台行为

新版控制台设置页会列出所有连接及其来源（`部署配置` 或 `旧版配置`）、模型、声明合法性（`configValid`/`invalidReason`），并在密钥来自进程环境时显示 `密钥来自环境变量` 标记。页面也会显示当前实际使用的连接。

从 Nacos 3.4.0 起，两套控制台 UI 默认以只读方式展示脱敏后的 Copilot 设置，不可编辑或保存；新版控制台的连接选择器也为只读。页面会引导用户改用部署配置。临时开启写入后，页面仍会提示保存接口将在未来移除。

开启写入时，任何已声明连接都可以被选中，包括被禁用、声明非法或缺少凭据的连接；可用性在发送请求时判定，无法运行的已选连接会被跳过。选择仅校验 ID 语法以及连接是否存在于上一次刷新得到的连接表中，因此同一次保存才首次声明的连接需要等到下一次刷新后才能被选中。保存只做校验、持久化和重新发布本节点快照，不进行 DNS 查询、提供方探测或 Studio 等待。选择 `自动` 会清除已存选择，回到默认选择顺序。

部署配置优先于已存选择。设置了 `nacos.copilot.selectedConnection` 时，从控制台保存的连接（或 `自动`）会写入配置，但不会改变当前使用的连接。页面会显示提示并指出部署配置指定的连接；API 通过 `effectiveSelectedConnection` 和 `selectedConnectionSource` 返回生效选择及其来源：部署配置声明时为 `DEPLOYMENT`，已存值生效时为 `STORED`，没有配置任何选择时为 `NONE`。移除该部署项并重启节点后，已存选择才会生效。

Console API 的合法 `selectedConnection`、`effectiveSelectedConnection` 及 `activeConnection`、`connections[].name` 返回 canonical ID。部署或存储中的非法非空选择保留原值及来源用于诊断，并告警回退；它不是 `自动` 清除，也不是可路由 ID。UI 直接提交后端 ID，`displayName` 仅用于展示。GET 将合法已存选择归一化后返回，不会重写文档；无关补丁保留原始已存声明。提交非空选择时校验 ID 语法并保存 canonical ID；空串或纯空白为 `自动` 持久化 JSON `null` 清除声明。省略字段或提交 JSON `null` 保留已存选择。语法非法，或选择未指向任何已声明连接时返回 HTTP 400；被禁用、声明非法或缺少凭据的连接会被接受。

已存文档无法读取或不是合法 JSON 对象时，读取接口返回 HTTP 503 / `SERVER_ERROR`，不返回凭证细节或虚构默认值；JSON 后的多余内容也会被拒绝。保存遇到同样的文档时，会在写入前拒绝请求。

保存只修改提交的字段；未提交字段及已有 `null` 清除声明会保留。请求先校验并读取已存文档；已有文档时使用其 MD5 做 CAS 条件更新，冲突时重新读取并应用补丁；文档缺失时首次采用普通创建或更新发布，不保证并发首次发布互不覆盖。持久化后解析并激活当前节点的快照。持久化前读取或写入失败时拒绝保存，运行状态不变。激活异常返回带脱敏原因的 "stored but not activated" 错误。持久化后本地读取偶发失败仍是延后处理的缺口，不引入补偿协议。

已保存的 apiKey 不会以明文返回：Console API 返回掩码，连接元数据只说明是否配置了凭据及其来源（`ENVIRONMENT`、`DEPLOYMENT` 或 `CONSOLE`），不包含凭据值。已保存但当前不存在的选择仍会以告警形式显示，便于修改。

## 6. 从已废弃的 apiKey 与 model 迁移

**升级到 Nacos 3.4.0：**`POST /v3/console/copilot/config` 已废弃且默认关闭。该接口将在未来版本移除，具体版本尚未公布。此变更不会关闭 Copilot，也不会删除、清空或改写已存设置。除非更高优先级的部署配置覆盖或显式清除凭据，已存密钥仍可按现有路由规则通过 `legacy` 连接使用，无需重新开启写入或提交密钥。

旧版本通过 `nacos.copilot.apiKey`、`nacos.copilot.model`、控制台保存字段或 `COPILOT_API_KEY` 配置隐式 `legacy` 连接。新部署或迁移已有部署时：

1. 按[定义连接](#2-定义连接)中的示例声明一个带稳定名称的部署侧连接，填写 `providerId`、`model` 和 `apiKey`。
2. 可选：把 `nacos.copilot.selectedConnection` 设置为该连接名。如果曾通过 Console API 管理 AgentScope Studio，请将相关设置迁移到 `nacos.copilot.studioUrl` 和 `nacos.copilot.studioProject`。
3. 重启或触发配置刷新，然后在控制台设置页确认当前使用的连接。
4. 确认新连接可用后，删除不再需要的旧版部署配置，并更新脚本和集成，停止调用保存接口。

注意：

- 旧连接凭据依次使用部署 `nacos.copilot.apiKey`、已存 `apiKey`、`COPILOT_API_KEY`。最高声明层的显式清除阻断更低来源。清除已存密钥阻断环境变量兜底，但不能抹掉部署凭据；此时来源仍为 `DEPLOYMENT`。
- 只有开启控制台写入后，才能编辑或清除已废弃的密钥和模型字段，即使没有运行时 `LEGACY` 连接也一样。
- 没有真实旧配置声明时，内置默认值不会生成虚构的旧连接或告警。真实 `LEGACY` 连接每次刷新输出迁移告警，弃用窗口内继续服务；仅命名为 `legacy` 的部署连接不会触发该告警。

### 6.1 临时兼容控制台写入

如果脚本或自定义集成仍依赖[已废弃的保存接口](../console-api/#112-保存copilot配置)，请在部署配置中设置以下布尔开关：

```properties
nacos.copilot.console-config-write-enabled=true
```

该开关默认为 `false`。请重启每个提供该 API 的 Console 或 merged 实例；热更新不会使该开关生效。既有鉴权、补丁合并和凭据脱敏规则仍然适用。迁移完成后，删除该配置项或将其设为 `false`，并再次重启这些实例。关闭写入不改变任何已存配置。
