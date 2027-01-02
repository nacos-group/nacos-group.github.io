---
title: 控制台API
keywords: [ Nacos,控制台API ]
description: Nacos 控制台的一些API，如果您需要自定义开发Nacos对应的控制台UI，可以使用这些API进行数据的获取。
sidebar:
  order: 13
---

# 控制台API

Nacos 提供了若干开放的控制台API，当您有自定义开发Nacos对应的控制台UI需求时，您可以通过这些API，获取Nacos
Server节点中的数据，从而实现自定义的Nacos控制台UI界面。

如果需要关闭默认控制台 UI 并接入自定义 UI，请先阅读[控制台手册](./console.md)，确认控制台入口、端口和 UI 开关配置。

## 0. 控制台API 相关说明

### 0.1. 适用边界

控制台 API 面向 Nacos 控制台和自定义控制台 UI。它服务于页面展示、表单提交和控制台交互流程。

| 适合使用 | 不适合使用 |
| --- | --- |
| 自定义 Nacos 控制台 UI。 | 业务应用运行时访问配置和服务。 |
| 对接默认控制台已有的页面数据和交互流程。 | 构建发布平台、审计平台或运维自动化脚本。 |
| 在关闭默认控制台 UI 后，为自定义 UI 提供服务端数据。 | 替代 Admin API 做通用管理面集成。 |

业务应用请使用 SDK 或[客户端 API](../user/open-api.md)。运维平台、发布平台和自动化脚本请优先使用[运维 API](./admin-api.md)或[运维 SDK](./maintainer-sdk.md)。

### 0.2. 统一路径格式

Nacos的控制台 API，使用统一的Path格式进行的规范。格式为`[/$nacos.console.contextPath]/v3/console/[module]/[subPath]...`,
其中

- `$nacos.console.contextPath`：控制台的根路径，默认为``，可以通过`nacos.console.contextPath`配置项进行修改。
- `module`：控制台的模块名称，例如`server`、`cs`、`ns`、`core`等。
- `subPath`：控制台的子路径，例如`state`、`namespace`、`config`等， 可能有多层子路径。

下列列出的控制台API，采用默认`$nacos.console.contextPath`的情况进行展示，若已修改部署环境中的`$nacos.console.contextPath`
配置项，请自行修改调用API时的请求URL。

同时下列列出的控制台API样例中，均采用默认Nacos Console的端口进行展示，若已修改部署环境中的`$nacos.console.port`
配置项，请自行修改调用API时的请求URL。

### 0.3. 鉴权认证

Console API 默认开启鉴权。除文中标记为公开的接口外，调用方需携带有效身份，并具备对应操作的权限。

使用默认鉴权插件时，先按[配置访问凭据](../user/auth.mdx)登录，将响应中的 `accessToken` 保存到 `NACOS_ACCESS_TOKEN` 环境变量，再在同一终端运行下文示例。示例使用 Bash（Windows 可使用 Git Bash 或 WSL），通过 `accessToken` 请求头携带 token；请求头要求适用于所有受保护接口，不再逐一列入参数表。

鉴权失败时检查账号密码、token 是否过期以及资源权限；token 过期后重新登录并更新变量。登录控制台不会自动为终端中的 curl 配置身份。

排障时建议携带可选的 `Nacos-Request-Id` 请求头，公共约定和示例见 [HTTP 请求关联 ID](../user/overview/api-overview.md#34-http-请求关联-id)。

### 0.4. Swagger 类型文档

Nacos 3.X 的控制台 API 也提供了Swagger风格的文档，您可以通过访问[Nacos Swagger控制台 API](/swagger/console/)查看。

类型 `map<string, any>` 表示键为字符串、值可以是任意 JSON 类型（字符串、数字、布尔值、对象、数组或 `null`）。明确标注值类型的映射，例如 `map<string, string>`，仍须遵守其值类型约束。

## 1. Nacos 基础控制台API

基础控制台API提供了Nacos 集群的基础信息，例如集群信息、命名空间信息等。

### 1.1. 获取集群状态信息

#### 接口描述

通过该接口，可以获取到Nacos 集群的基础状态和开关信息，例如：版本号，运行模式，鉴权是否开启等；该接口不会返回Nacos 集群的节点信息。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

公开接口，无需身份信息。

#### 请求URL

`/v3/console/server/state`

#### 请求参数

无

#### 返回数据

直接返回 JSON 对象 `map<string, string>`，不使用 `Result` 包装。开关和数字也以字符串返回；未配置的 `function_mode` 可以为 `null`。

| 参数名                           | 参数类型      | 描述                                                                        |
|-------------------------------|-----------|---------------------------------------------------------------------------|
| version                       | `string` | Nacos集群的版本号，例如`3.0.0`                                                     |
| startup_mode                  | `string` | Nacos集群的模式，例如`standalone`、`cluster`                                       |
| server_port                   | `string` | Nacos集群的主端口，例如`"8848"`。 |
| function_mode                 | `string` | Nacos集群的功能模式，例如`config`、`naming`、`all`, 若为`null`时，相当于`all`                |
| datasource_platform           | `string` | Nacos集群的数据源类型，例如`mysql`、`derby`等，若为``时，说明使用默认数据源类型                        |
| console_ui_enabled            | `string` | Nacos控制台UI是否启用，值为 `"true"` 或 `"false"`。 |
| auth_enabled                  | `string` | Nacos是否启用鉴权，值为 `"true"` 或 `"false"`。 |
| ai_hub_enabled                | `string` | Nacos是否启用 Hub，值为 `"true"` 或 `"false"`。 |
| auth_admin_request            | `string` | Nacos是否需要初始化admin用户`nacos`，值为 `"true"` 或 `"false"`。 |
| auth_system_type              | `string` | Nacos鉴权的插件类型，例如`nacos`等，若为``时，说明使用默认鉴权系统类型                                |
| login_page_enabled            | `string` | Nacos控制台是否启用登录页，值为 `"true"` 或 `"false"`。 |
| plugin_datasource_log_enabled | `string` | Nacos是否启用打印数据源访问Debug日志，值为 `"true"` 或 `"false"`。 |
| config_retention_days         | `string` | Nacos集群的配置历史数据保留天数，单位为天。 |
| isManageCapacity              | `string` | Nacos是否启用配置容量限制检查，默认为`"true"`，开启时仅会统计当前配置的使用量，在超过限额时不会拒绝请求。 |
| isCapacityLimitCheck          | `string` | Nacos是否启用配置容量限制检查，默认为`"false"`，开启后当配置容量超出限额时，会拒绝配置的变更请求。 |
| defaultMaxSize                | `string` | Nacos集群的配置文件大小限制，单位为Byte，默认为`"102400"`，即100KB。 |
| defaultGroupQuota             | `string` | Nacos集群的单个分组（GroupName）下的配置文件数量限额，默认为`"200"`。 |
| defaultClusterQuota           | `string` | Nacos集群的整个集群配置文件数量限额，默认为`"100000"`。 |
| isHealthCheck                 | `string` | Nacos是否启用naming模块健康检查，默认为`"true"`，开启后当注册到nacos上的服务实例出现异常时，Nacos会主动剔除该服务端节点。 |
| ~~maxContent~~                | `string` | 已废弃，请使用`defaultMaxSize`。 |
| ~~defaultMaxAggrSize~~        | `string` | 未实际使用，已废弃。 |
| ~~defaultMaxAggrCount~~       | `string` | 未实际使用，已废弃。 |

#### 示例

* 请求示例

```shell
curl -X GET 'http://127.0.0.1:8080/v3/console/server/state'
```

* 返回示例

```json
{
  "defaultMaxSize": "102400",
  "auth_system_type": "nacos",
  "auth_enabled": "true",
  "ai_hub_enabled": "true",
  "defaultMaxAggrSize": "1024",
  "maxHealthCheckFailCount": "12",
  "maxContent": "10485760",
  "console_ui_enabled": "true",
  "defaultMaxAggrCount": "10000",
  "auth_admin_request": "false",
  "defaultGroupQuota": "200",
  "config_retention_days": "30",
  "startup_mode": "standalone",
  "isHealthCheck": "true",
  "version": "3.0.0-SNAPSHOT",
  "function_mode": null,
  "isManageCapacity": "true",
  "isCapacityLimitCheck": "false",
  "datasource_platform": "",
  "notifyConnectTimeout": "100",
  "server_port": "8848",
  "notifySocketTimeout": "200",
  "defaultClusterQuota": "100000",
  "login_page_enabled": "false",
  "plugin_datasource_log_enabled": "false"
}
```

### 1.2. 获取控制台公告信息

#### 接口描述

通过该接口，可以获取到Nacos 控制台希望在浏览器中显示的公告信息。Nacos默认控制台UI会在未开启鉴权时调用此接口，返回集群未开启鉴权的提示。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

公开接口，无需身份信息。

#### 请求URL

`/v3/console/server/announcement`

#### 请求参数

| 参数名        | 类型       | 必填 | 参数描述                                        |
|------------|----------|----|---------------------------------------------|
| `language` | `string` | 否  | 访问的语言i18n值，默认为`zh-CN`，目前仅支持`zh-CN`和`en-US`。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述      |
|--------|----------|---------|
| `data` | `string` | 控制台公告内容 |

#### 示例

* 请求示例

```shell
curl -X GET 'http://127.0.0.1:8080/v3/console/server/announcement?language=zh-CN'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "当前集群没有开启鉴权，请参考<a href=\"https://nacos.io/zh-cn/docs/v2/guide/user/auth.html\">文档</a>开启鉴权~"
}
```

### 1.3. 获取控制台引导内容

#### 接口描述

通过该接口，可以获取Nacos控制台的引导信息。Nacos默认控制台UI会在关闭Nacos控制台UI时调用，以获取引导信息，相关详情请参考[控制台手册](./console.md)。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

公开接口，无需身份信息。

#### 请求URL

`/v3/console/server/guide`

#### 请求参数

无

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述      |
|--------|----------|---------|
| `data` | `string` | 控制台引导内容 | 

#### 示例

* 请求示例

```shell
curl -X GET 'http://127.0.0.1:8080/v3/console/server/guide'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "当前节点已关闭Nacos开源控制台使用，请修改application.properties中的nacos.console.ui.enabled参数为true打开开源控制台使用，详情查看<a href=\"https://nacos.io/zh-cn/docs/v2/guide/admin/console-guide.html\">文档</a>中关于<code>关闭默认控制台部分</code>。"
}
```

### 1.4. 获取Nacos控制台的存活状态

#### 接口描述

通过该接口，可以获取Nacos控制台的存活状态，Nacos控制台是否可正常接受和响应请求。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

公开接口，无需身份信息。

#### 请求URL

`/v3/console/health/liveness`

#### 请求参数

无

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述      |
|--------|----------|---------|
| `data` | `string` | 固定为`ok` |

#### 示例

* 请求示例

```shell
curl -X GET 'http://127.0.0.1:8080/v3/console/health/liveness'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 1.5. 获取Nacos控制台的可读状态

#### 接口描述

通过该接口，可以获取Nacos控制台的是否处于可读取状态，即Nacos控制台是否可以读取到数据。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

公开接口，无需身份信息。

#### 请求URL

`/v3/console/health/readiness`

#### 请求参数

无

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述                               |
|--------|----------|----------------------------------|
| `data` | `string` | 若为可读状态时，固定为`ok`，否则为不可读的模块即对应原因信息 |

#### 示例

* 请求示例

```shell
curl -X GET 'http://127.0.0.1:8080/v3/console/health/readiness'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 1.6. 获取Nacos节点运行信息

#### 接口描述

通过该接口，可以获取Nacos节点运行信息，包括节点ip，节点运行状态，节点元数据等。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要Nacos 管理员用户权限。

#### 请求URL

`/v3/console/core/cluster/nodes`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `keyword` | `string` | 否 | 按节点地址或状态等信息筛选节点。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名 | 参数类型 | 描述 |
|-----|------|----|
| `data` | `array<NacosMember>` | 集群节点列表。 |
| `data[].ip` | `string` | 节点 IP。 |
| `data[].port` | `integer` | 节点主端口。 |
| `data[].state` | `string` | 节点状态：`STARTING`、`UP`、`SUSPICIOUS`、`DOWN` 或 `ISOLATION`。 |
| `data[].address` | `string` | 节点地址。 |
| `data[].extendInfo` | `map<string, any>` | 节点扩展信息；值可以是任意 JSON 类型，例如版本字符串、端口数字、布尔开关或嵌套对象。 |
| `data[].abilities` | `ServerAbilities` | 节点支持的功能能力。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/core/cluster/nodes?keyword=127.0.0.1'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "ip": "127.0.0.1",
      "port": 8848,
      "state": "UP",
      "extendInfo": {
        "lastRefreshTime": 1733221062619,
        "raftMetaData": {
          "metaDataMap": {
            "naming_instance_metadata": {
              "leader": "127.0.0.1:7848",
              "raftGroupMember": [
                "127.0.0.1:7848"
              ],
              "term": 1
            },
            "naming_persistent_service": {
              "leader": "127.0.0.1:7848",
              "raftGroupMember": [
                "127.0.0.1:7848"
              ],
              "term": 1
            },
            "naming_persistent_service_v2": {
              "leader": "127.0.0.1:7848",
              "raftGroupMember": [
                "127.0.0.1:7848"
              ],
              "term": 1
            },
            "naming_service_metadata": {
              "leader": "127.0.0.1:7848",
              "raftGroupMember": [
                "127.0.0.1:7848"
              ],
              "term": 1
            }
          }
        },
        "raftPort": "7848",
        "readyToUpgrade": true,
        "supportGrayModel": true,
        "version": "3.0.0-SNAPSHOT"
      },
      "address": "127.0.0.1:8848",
      "failAccessCnt": 0,
      "abilities": {
        "remoteAbility": {
          "supportRemoteConnection": true,
          "grpcReportEnabled": true
        },
        "configAbility": {
          "supportRemoteMetrics": false
        },
        "namingAbility": {
          "supportJraft": true
        }
      },
      "grpcReportEnabled": true
    }
  ]
}
```

### 1.7. 获取Nacos命名空间列表

#### 接口描述

通过该接口，可以获取当前Nacos集群的命名空间列表。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

任意有效鉴权身份信息。

> 由于命名空间是Nacos的基础隔离概念，因此大多数数据查询的接口都需要选择某个命名空间才能进行查询。因此，获取命名空间列表的能力应该是任意有效身份信息用户均可访问。

#### 请求URL

`/v3/console/core/namespace/list`

#### 请求参数

无

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                 | 参数类型      | 描述                                           |
|---------------------|-----------|----------------------------------------------|
| `namespace`         | `string` | 命名空间id                                       |
| `namespaceShowName` | `string` | 命名空间名称                                       |
| `namespaceDesc`     | `string` | 命名空间描述                                       |
| `configCount`       | `integer` | 命名空间下的配置个数                                   |
| `quota`             | `integer` | 命名空间的配置个数配额，需开启配置配额功能才会实际生效，默认不开启，仅做预留字段。    |
| `type`              | `integer` | 命名空间的类型，预留字段，目前为`0`时为默认命名空间、`2`时为自定义创建的命名空间。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/core/namespace/list'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "namespace": "public",
      "namespaceShowName": "public",
      "namespaceDesc": "Default Namespace",
      "quota": 200,
      "configCount": 0,
      "type": 0
    }
  ]
}
```

### 1.8. 获取命名空间详情

#### 接口描述

通过该接口，可以获取指定命名空间的详情。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要Nacos 管理员用户权限。

#### 请求URL

`/v3/console/core/namespace`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述    |
|---------------|----------|----|---------|
| `namespaceId` | `string` | 是  | 命名空间id。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                 | 参数类型      | 描述                                           |
|---------------------|-----------|----------------------------------------------|
| `data` | `Namespace` | 命名空间详情。 |
| `namespace`         | `string` | 命名空间id                                       |
| `namespaceShowName` | `string` | 命名空间名称                                       |
| `namespaceDesc`     | `string` | 命名空间描述                                       |
| `configCount`       | `integer` | 命名空间下的配置个数                                   |
| `quota`             | `integer` | 命名空间的配置个数配额，需开启配置配额功能才会实际生效，默认不开启，仅做预留字段。    |
| `type`              | `integer` | 命名空间的类型，预留字段，目前为`0`时为默认命名空间、`2`时为自定义创建的命名空间。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/core/namespace?namespaceId=public'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "namespace": "public",
    "namespaceShowName": "public",
    "namespaceDesc": "Default Namespace",
    "quota": 200,
    "configCount": 0,
    "type": 0
  }
}
```

### 1.9. 创建新命名空间

#### 接口描述

通过该接口，可以创建新的命名空间。

#### 起始版本

`3.0.0`

#### 请求方式

`POST`

#### 鉴权状态

需要Nacos 管理员用户权限。

#### 请求URL

`/v3/console/core/namespace`

#### 请求参数

| 参数名                 | 类型       | 必填 | 参数描述                     |
|---------------------|----------|----|--------------------------|
| `customNamespaceId` | `string` | 否  | 命名空间id，未填入时将会使用UUID生成ID。 |
| `namespaceName`     | `string` | 是  | 命名空间名称。                  |
| `namespaceDesc`     | `string` | 否  | 命名空间描述。                  |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型      | 描述          |
|--------|-----------|-------------|
| `data` | `boolean` | 创建命名空间是否成功。 | 

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/core/namespace' -d 'namespaceName=test&namespaceDesc=test'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 1.10. 更新命名空间

#### 接口描述

通过该接口，可以更新命名空间的信息，无法更新命名空间ID，仅能更新命名空间的名称和描述。

#### 起始版本

`3.0.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要Nacos 管理员用户权限。

#### 请求URL

`/v3/console/core/namespace`

#### 请求参数

| 参数名             | 类型       | 必填 | 参数描述    |
|-----------------|----------|----|---------|
| `namespaceId`   | `string` | 是  | 命名空间ID  |
| `namespaceName` | `string` | 是  | 命名空间名称。 |
| `namespaceDesc` | `string` | 否  | 命名空间描述。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型      | 描述          |
|--------|-----------|-------------|
| `data` | `boolean` | 更新命名空间是否成功。 | 

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/core/namespace' -d 'namespaceId=test&namespaceName=test&namespaceDesc=test'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 1.11. 删除命名空间

#### 接口描述

通过该接口，可以删除命名空间。默认命名空间`public`无法被删除。

#### 起始版本

`3.0.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要Nacos 管理员用户权限。

#### 请求URL

`/v3/console/core/namespace`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述    |
|---------------|----------|----|---------|
| `namespaceId` | `string` | 是  | 命名空间ID。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型      | 描述          |
|--------|-----------|-------------|
| `data` | `boolean` | 删除命名空间是否成功。 | 

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/core/namespace?namespaceId=test'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 1.12. 检查命名空间是否存在

#### 接口描述

通过该接口，可以检查命名空间ID是否存在。默认控制台ID将在创建命名空间前调用，确认自定义的命名空间ID是否已经存在，以防冲突。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

任意有效鉴权身份信息。

#### 请求URL

`/v3/console/core/namespace/exist`

#### 请求参数

| 参数名                 | 类型       | 必填 | 参数描述                          |
|---------------------|----------|----|-------------------------------|
| `customNamespaceId` | `string` | 是  | 命名空间ID，传入空字符串时认为是需要自动生成的UUID。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型      | 描述                             |
|--------|-----------|--------------------------------|
| `data` | `boolean` | 命名空间是否存在，存在是为`true`，否则为`false` |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/core/namespace/exist?customNamespaceId=test'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": false
}
```

### 1.13. 获取插件详情

#### 接口描述

通过该接口，可以按类型和名称获取指定插件的详情信息。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/plugin`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `pluginType` | `string` | **是** | 插件类型，如 `auth`、`control`、`datasource-dialect`。 |
| `pluginName` | `string` | **是** | 插件名称，如 `nacos`；完整身份为 `pluginType:pluginName`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `PluginDetailVO` | 插件详情。 |
| data.pluginId | `string` | 插件唯一标识。 |
| data.pluginType | `string` | 插件类型。 |
| data.pluginName | `string` | 插件名称。 |
| data.enabled | `boolean` | 当前是否已启用。 |
| data.critical | `boolean` | 是否为关键插件（关键插件不可被禁用）。 |
| data.typeCritical | `boolean` | 插件类型是否声明为 critical。 |
| data.executionMode | `string` | `EXCLUSIVE`、`CHAIN`、`ROUTED` 或 `BROADCAST`。 |
| data.exclusive | `boolean` | 是否为排他选择类型。 |
| data.configurable | `boolean` | 是否支持控制台动态配置。 |
| data.config | `map<string, string>` | 有效配置，敏感项显示 masked marker。 |
| data.configDefinitions | `array<ConfigItemDefinition>` | 配置项定义列表。 |
| data.configValueMetas | `map<string, PluginConfigValueMeta>` | 以配置键为索引的有效来源及覆盖信息。 |

`ConfigItemDefinition` 包含 `key`、`name`、`description`、`defaultValue`、`type`、`required`、`enumValues: array<string>`、`aliases: array<string>`、`sensitive` 和 `effectMode`；`PluginConfigValueMeta` 包含 `key`、`source` 和 `overridden`。其中 `type` 可为 `STRING`、`NUMBER`、`BOOLEAN`、`ENUM`，`effectMode` 可为 `RUNTIME`、`RESTART`，`source` 可为 `DEFAULT`、`STATIC`、`RUNTIME_PERSISTED`、`LOCAL_ONLY`。

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/plugin?pluginType=auth&pluginName=nacos'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "pluginId": "auth:nacos",
    "pluginType": "auth",
    "pluginName": "nacos",
    "enabled": true,
    "config": {},
    "configDefinitions": [],
    "configValueMetas": {}
  }
}
```

### 1.14. 查询插件在集群节点上的可用性

#### 接口描述

通过该接口，可以获取指定插件在各集群节点上的可用情况。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/plugin/availability`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `pluginType` | `string` | **是** | 插件类型，如 `auth`、`control`、`datasource-dialect`。 |
| `pluginName` | `string` | **是** | 插件名称。 |

#### 返回数据

返回 data 为 Map&lt;节点地址, 是否可用&gt;，键为 Nacos 节点地址（如 `127.0.0.1:8848`），值为该节点上该插件是否可用。

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/plugin/availability?pluginType=auth&pluginName=nacos'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "127.0.0.1:8848": true
  }
}
```

### 1.15. 更新插件配置

#### 接口描述

替换目标运行时来源的完整配置 map。只能提交 definitions 中 `RUNTIME` 项；`RESTART` 项在 Next Console 中只读，修改、删除或新增都会被拒绝。敏感字段返回 masked marker 时，原样提交 marker 表示保留目标来源中已有值。

#### 起始版本

`3.2.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/plugin/config`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `pluginType` | `string` | **是** | 插件类型。 |
| `pluginName` | `string` | **是** | 插件名称。 |
| `config` | `string` | **是** | 完整 JSON item map，具体字段由插件 definitions 定义。 |
| `localOnly` | `boolean` | 否 | `true` 仅写当前节点的 `LOCAL_ONLY`；否则写 `RUNTIME_PERSISTED`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果描述信息。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/plugin/config' \
  -d 'pluginType=auth' \
  -d 'pluginName=ldap' \
  -d 'config={"connect-timeout":"6000"}' \
  -d 'localOnly=false'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "Plugin configuration updated successfully"
}
```

### 1.16. 获取插件列表

#### 接口描述

通过该接口，可以获取插件列表，可按插件类型筛选。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/plugin/list`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `pluginType` | `string` | 否 | 插件类型；不传则返回所有类型的插件列表。 |

#### 返回数据

返回 data 为插件信息数组，每项包含名称、类型、状态、critical、executionMode、configurable 等元数据。

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/plugin/list?pluginType=auth'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "name": "nacos",
      "type": "auth",
      "enabled": true
    }
  ]
}
```

### 1.17. 启用或禁用插件

#### 接口描述

更新插件状态。集群持久化状态优先于静态初值，本地状态优先于持久化状态。EXCLUSIVE 选择、PRE_CONTEXT 实现和 active critical provider 的非法运行时修改会被拒绝。

#### 起始版本

`3.2.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/plugin/status`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `pluginType` | `string` | **是** | 插件类型。 |
| `pluginName` | `string` | **是** | 插件名称。 |
| `enabled` | `boolean` | **是** | 是否启用，`true` 启用、`false` 禁用。 |
| `localOnly` | `boolean` | 否 | 是否仅更新本地节点插件状态，默认为 `false`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果描述信息。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/plugin/status' \
  -d 'pluginType=auth' \
  -d 'pluginName=ldap' \
  -d 'enabled=true' \
  -d 'localOnly=false'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "Plugin status updated successfully"
}
```

## 2. 配置管理

### 2.1. 获取配置详情

#### 接口描述

通过该接口，可以获取指定配置的详情。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/cs/config`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                |
|---------------|----------|----|---------------------|
| `dataId`      | `string` | 是  | 配置ID。               |
| `groupName`   | `string` | 是  | 配置分组。               |
| `namespaceId` | `string` | 否  | 命名空间ID，默认值为`public` |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                | 参数类型     | 描述                         |
|--------------------|----------|----------------------------|
| `data`             | `ConfigDetailInfo` | 配置详情。 |
| `id`               | `string` | 配置在存储系统中的 ID，以字符串返回以避免大整数精度丢失。 |
| `schema`           | `string` | 配置的 Schema 内容，未设置时为空。 |
| `dataId`           | `string` | 配置ID。                      |
| `groupName`        | `string` | 配置分组。                      |
| `namespaceId`      | `string` | 命名空间ID。                    |
| `content`          | `string` | 配置内容。                      |
| `desc`             | `string` | 配置描述。                      |
| `md5`              | `string` | 配置内容的MD5值。                 |
| `configTags`       | `string` | 配置的标签。                     |
| `encryptedDataKey` | `string` | 加密配置内容的密钥，使用配置加密插件时存在。     |
| `appName`          | `string` | 配置所属的应用名称。                 |
| `type`             | `string` | 配置类型。                      |
| `createTime`       | `integer` | 配置创建时间。                    |
| `modifyTime`       | `integer` | 配置修改时间。                    |
| `createUser`       | `string` | 配置创建人。                     |
| `createIp`         | `string` | 配置创建IP。                    |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/cs/config?dataId=test&groupName=test'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "appName": "",
    "configTags": null,
    "content": "test",
    "createIp": "127.0.0.1",
    "createTime": 1741681316620,
    "createUser": "nacos",
    "dataId": "test",
    "desc": null,
    "encryptedDataKey": "",
    "groupName": "test",
    "id": "873472517803610112",
    "md5": "098f6bcd4621d373cade4e832627b4f6",
    "modifyTime": 1741681316620,
    "namespaceId": "public",
    "type": "text"
  }
}
```

### 2.2. 发布配置

#### 接口描述

通过该接口，可以创建新的配置或更新已有配置。

#### 起始版本

`3.0.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/cs/config`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                     |
|---------------|----------|----|--------------------------|
| `dataId`      | `string` | 是  | 配置ID。                    |
| `groupName`   | `string` | 是  | 配置分组。                    |
| `namespaceId` | `string` | 否  | 命名空间ID，默认值为`public`      |
| `content`     | `string` | 是  | 配置内容。                    |
| `desc`        | `string` | 否  | 配置描述。                    |
| `changeMessage` | `string` | 否 | 本次发布的可选说明，最多 512 个 Unicode 码点；不是配置描述。 |
| `type`        | `string` | 否  | 配置类型，默认值为`text`。         |
| `configTags`  | `string` | 否  | 配置标签，多个标签之间用英文逗号分隔。      |
| `appName`     | `string` | 否  | 配置所属应用名称，主要用于标记配置所使用的应用。 |
| `use` | `string` | 否 | 配置使用场景。 |
| `effect` | `string` | 否 | 配置生效范围。 |
| `schema` | `string` | 否 | 配置内容对应的 Schema。 |
| `tag` | `string` | 否 | 配置灰度标签。 |
| `srcUser` | `string` | 否 | 发布操作的来源用户标识。 |
| `encryptedDataKey` | `string` | 否 | 加密配置的数据密钥。 |

- 当配置已存在(`dataId`,`groupName`相同)时，再次调用此接口将会对此配置进行更新
- 同时更新配置时，若请求`Header`中存在`betaIps`，则会将配置标记为BETA配置，在终止BETA或完全发布配置之前，控制台UI需要进行特殊处理。

提交说明的空白处理、历史操作语义及版本适用条件见[发布操作的提交说明](../user/config/publish-query-listen.md#发布操作的提交说明)。

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型      | 描述        |
|--------|-----------|-----------|
| `data` | `boolean` | 创建配置是否成功。 | 

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/cs/config' -d 'dataId=test&groupName=test&namespaceId=public&content=test' --data-urlencode 'changeMessage=Update release settings'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 2.3. 删除配置

#### 接口描述

通过该接口，可以删除指定配置。

#### 起始版本

`3.0.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/cs/config`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                 |
|---------------|----------|----|----------------------|
| `dataId`      | `string` | 是  | 配置ID。                |
| `groupName`   | `string` | 是  | 配置分组。                |
| `namespaceId` | `string` | 否  | 命名空间ID，默认值为`public`。 |
| `tag` | `string` | 否 | 配置灰度标签。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型      | 描述        |
|--------|-----------|-----------|
| `data` | `boolean` | 删除配置是否成功。 | 

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/cs/config?dataId=test&groupName=test'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 2.4. 批量删除配置

#### 接口描述

通过该接口，可以批量删除指定配置。

#### 起始版本

`3.0.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/cs/config/batchDelete`

#### 请求参数

| 参数名   | 类型       | 必填 | 参数描述                                  |
|-------|----------|----|---------------------------------------|
| `ids` | `array<integer>` | 是  | 配置的存储ID列表，并非`dataId`列表，多个ID之间用英文逗号分隔。 |
| `namespaceId` | `string` | 否 | 配置所属命名空间 ID，默认值为 `public`。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型      | 描述        |
|--------|-----------|-----------|
| `data` | `boolean` | 删除配置是否成功。 | 

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/cs/config/batchDelete?ids=838025461287096320,838025489170829312'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 2.5. 查询配置列表

#### 接口描述

通过该接口，可以查询指定命名空间下的配置列表。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/cs/config/list`

#### 请求参数

| 参数名           | 类型        | 必填 | 参数描述                                                                            |
|---------------|-----------|----|---------------------------------------------------------------------------------|
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |
| `dataId`      | `string` | **是** | 配置ID，当`search`为`blur`时，可使用`*`进行模糊搜索，例如`test*`，当值为``或缺失时，查询全部符合`groupName`条件的配置。 |
| `groupName`   | `string` | **是** | 配置分组，当`search`为`blur`时，可使用`*`进行模糊搜索，例如`test*`，当值为``或缺失时，查询全部符合`dataId`条件的配置。    |
| `search`      | `string` | 否  | 搜索模式：`blur`（模糊）或 `accurate`（精确）。 |
| `namespaceId` | `string` | 否  | 命名空间ID，默认值为`public`。                                                            |
| `appName`     | `string` | 否  | 配置所属应用名称，默认为空，传入时过滤归属于此应用的配置，值为空时查询所有应用的配置。                                     |
| `configTags`  | `string` | 否  | 配置标签，多个标签之间用英文逗号分隔，默认为空，传入时过滤拥有此tag的配置，值为空时查询所有tag的配置。                          |
| `type`        | `string` | 否  | 配置的类型，默认值为空，传入时过滤此类型的配置，值为空时查询所有类型的配置。                                          |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                          | 参数类型     | 描述                         |
|------------------------------|----------|----------------------------|
| `totalCount`                 | `integer` | 符合规则的配置总数。                 |
| `pagesAvailable`             | `integer` | 可用页码总数。                    |
| `pageNumber`                 | `integer` | 当前页码。                      |
| `data`                       | `Page<ConfigBasicInfo>` | 配置分页结果。 |
| `pageItems`                  | `array<ConfigBasicInfo>` | 符合规则的配置列表。 |
| `pageItems`[i].`id`          | `string` | 配置在存储系统中的ID，一般为Long类型的字符串。 |
| `pageItems`[i].`dataId`      | `string` | 配置ID。                      |
| `pageItems`[i].`groupName`   | `string` | 配置分组。                      |
| `pageItems`[i].`namespaceId` | `string` | 命名空间ID。                    |
| `pageItems`[i].`md5`         | `string` | 配置内容的MD5值。                 |
| `pageItems`[i].`appName`     | `string` | 配置所属的应用名称。                 |
| `pageItems`[i].`type`        | `string` | 配置类型。                      |
| `pageItems`[i].`createTime`  | `integer` | 配置创建时间。                    |
| `pageItems`[i].`modifyTime`  | `integer` | 配置修改时间。                    |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/cs/config/list?dataId=&groupName=&appName=&configTags=&pageNo=1&pageSize=10&namespaceId=&type=&search=blur'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "pageItems": [
      {
        "appName": "",
        "createTime": 0,
        "dataId": "aaa",
        "groupName": "DEFAULT_GROUP",
        "id": "873471898128748544",
        "md5": null,
        "modifyTime": 0,
        "namespaceId": "public",
        "type": "text"
      },
      {
        "appName": "",
        "createTime": 0,
        "dataId": "bbb",
        "groupName": "DEFAULT_GROUP",
        "id": "873473460813172736",
        "md5": null,
        "modifyTime": 0,
        "namespaceId": "public",
        "type": "text"
      }
    ],
    "pageNumber": 1,
    "pagesAvailable": 1,
    "totalCount": 2
  }
}
```

### 2.6. 通过配置内容查询配置

:::note
此接口性能较低，过多调用容易造成稳定性问题，请尽量使用其他接口。
:::

#### 接口描述

通过该接口，可以通过配置内容查询对应配置的列表。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/cs/config/searchDetail`

#### 请求参数

| 参数名           | 类型        | 必填 | 参数描述                                                                            |
|---------------|-----------|----|---------------------------------------------------------------------------------|
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |
| `search`      | `string` | 否  | 搜索模式：`blur`（模糊）或 `accurate`（精确），默认为 `blur`。 |
| `namespaceId` | `string` | 否  | 命名空间ID，默认值为`public`。                                                            |
| `dataId`      | `string` | 否  | 配置ID，当`search`为`blur`时，可使用`*`进行模糊搜索，例如`test*`，当值为``或缺失时，查询全部符合`groupName`条件的配置。 |
| `groupName`   | `string` | 否  | 配置分组，当`search`为`blur`时，可使用`*`进行模糊搜索，例如`test*`，当值为``或缺失时，查询全部符合`dataId`条件的配置。    |
| `appName`     | `string` | 否  | 配置所属应用名称，默认为空，传入时过滤归属于此应用的配置，值为空时查询所有应用的配置。                                     |
| `configTags`  | `string` | 否  | 配置标签，多个标签之间用英文逗号分隔，默认为空，传入时过滤拥有此tag的配置，值为空时查询所有tag的配置。                          |
| `type`         | `string` | 否  | 配置的类型，默认值为空，传入时过滤此类型的配置，值为空时查询所有类型的配置。                                          |
| `configDetail` | `string` | 是  | 配置内容检索条件，用于按配置内容过滤，支持模糊匹配（如 `*11*`）。                                         |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                          | 参数类型     | 描述                         |
|------------------------------|----------|----------------------------|
| `totalCount`                 | `integer` | 符合规则的配置总数。                 |
| `pagesAvailable`             | `integer` | 可用页码总数。                    |
| `pageNumber`                 | `integer` | 当前页码。                      |
| `data`                       | `Page<ConfigBasicInfo>` | 配置分页结果。 |
| `pageItems`                  | `array<ConfigBasicInfo>` | 符合规则的配置列表。 |
| `pageItems`[i].`id`          | `string` | 配置在存储系统中的ID，一般为Long类型的字符串。 |
| `pageItems`[i].`dataId`      | `string` | 配置ID。                      |
| `pageItems`[i].`groupName`   | `string` | 配置分组。                      |
| `pageItems`[i].`namespaceId` | `string` | 命名空间ID。                    |
| `pageItems`[i].`md5`         | `string` | 配置内容的MD5值。                 |
| `pageItems`[i].`appName`     | `string` | 配置所属的应用名称。                 |
| `pageItems`[i].`type`        | `string` | 配置类型。                      |
| `pageItems`[i].`createTime`  | `integer` | 配置创建时间。                    |
| `pageItems`[i].`modifyTime`  | `integer` | 配置修改时间。                    |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/cs/config/searchDetail?dataId=&groupName=&appName=&configTags=&pageNo=1&pageSize=10&namespaceId=&type=&search=blur&configDetail=*11*'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "pageItems": [
      {
        "appName": "",
        "createTime": 0,
        "dataId": "111",
        "groupName": "DEFAULT_GROUP",
        "id": "873475812546842624",
        "md5": null,
        "modifyTime": 0,
        "namespaceId": "public",
        "type": "text"
      }
    ],
    "pageNumber": 1,
    "pagesAvailable": 1,
    "totalCount": 1
  }
}
```

### 2.7. 查询配置的监听者列表

#### 接口描述

通过该接口，可以查询指定配置的监听者列表。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/cs/config/listener`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                 |
|---------------|----------|----|----------------------|
| `dataId`      | `string` | 是  | 配置ID。                |
| `groupName`   | `string` | 是  | 配置分组。                |
| `namespaceId` | `string` | 否  | 命名空间ID，默认值为`public`。 |
| `aggregation` | `boolean` | 否  | 是否聚合查询。             |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名               | 参数类型                  | 描述                                    |
|-------------------|-----------------------|---------------------------------------|
| `data` | `ConfigListenerInfo` | 配置订阅信息。 |
| `queryType`       | `string` | 订阅者查询类型，该接口为`config`。                 |
| `listenersStatus` | `map<string, string>` | 订阅者列表，key为订阅者IP，value为订阅者订阅当前配置的MD5值。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/cs/config/listener?dataId=test&groupName=test'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "listenersStatus": {
      "127.0.0.1": "32cacc65accfdab47954de3fc781e938"
    },
    "queryType": "config"
  }
}
```

### 2.8. 查询某个订阅者IP订阅了哪些配置

#### 接口描述

通过该接口，可以查询某个订阅者IP订阅了哪些配置。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/cs/config/listener/ip`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                 |
|---------------|----------|----|----------------------|
| `ip`          | `string` | 是  | 订阅者IP。               |
| `all`         | `boolean` | 否  | 是否查询全部订阅数据。         |
| `namespaceId` | `string` | 否  | 命名空间ID，默认值为`public`。 |
| `aggregation` | `boolean` | 否  | 是否聚合查询。             |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名               | 参数类型                  | 描述                                                                            |
|-------------------|-----------------------|-------------------------------------------------------------------------------|
| `data` | `ConfigListenerInfo` | 配置订阅信息。 |
| `queryType`       | `string` | 订阅者查询类型，该接口为`ip`。                                                             |
| `listenersStatus` | `map<string, string>` | 订阅者列表，key为订阅的配置信息，格式为`dataId`+`groupName`+`namespaceId`，value为订阅者订阅当前配置的MD5值。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/cs/config/listener/ip?ip=127.0.0.1'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "listenersStatus": {
      "qtc-user.yaml+DEFAULT_GROUP+public": "32cacc65accfdab47954de3fc781e938"
    },
    "queryType": "ip"
  }
}
```

### 2.9. 导出配置

#### 接口描述

通过该接口，可以将所选或所查询的配置，导出的配置为zip文件，进行备份或导入到其他Nacos集群。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/cs/config/export2`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                         |
|---------------|----------|----|------------------------------|
| `dataId`      | `string` | 否  | 需要导出的配置ID的pattern，例如`test*`。 |
| `groupName`   | `string` | 否  | 需要导出的配置分组的pattern，例如`test*`。 |
| `ids`         | `array<integer>` | 否  | 需要导出的配置的存储ID，多个ID用英文逗号分隔。    |
| `namespaceId` | `string` | 否  | 命名空间ID，默认值为`public`。         |
| `appName`     | `string` | 否  | 需要导出的配置所属的应用名称。              |

> 使用时建议分开使用 `ids` 和 `dataId` + `groupName` 的组合，只选择一种方式，另一类传入空字符串，否则可能导致导出文件为空内容。

#### 返回数据

导出成功返回 ZIP 文件的二进制内容（`string`，`format: binary`），以附件形式下载，不使用 `Result` JSON 包装。导出失败时返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)。

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET "http://127.0.0.1:8080/v3/console/cs/config/export2?dataId=&groupName=&ids=" --output ~/test.zip
```

* 返回示例

```shell
unzip ~/test.zip
> Archive:  /path/to/test.zip
>   inflating: DEFAULT_GROUP/111
>   inflating: DEFAULT_GROUP/qtc-user.yaml
>   inflating: .metadata.yml
```

### 2.10. 导入配置

:::note
目前导入配置接口能够同时支持旧版本导出的zip文件和新版本导出的zip文件，但后续版本可能会移除对旧版本格式导入导出配置的支持，建议使用新的[导出配置](#29-导出配置)
接口进行配置文件的导出。
:::

#### 接口描述

通过该接口，可以将从Nacos导出的zip文件导入到Nacos的指定命名空间中

#### 起始版本

`3.0.0`

#### 请求方式

`POST`

请求体类型：`multipart/form-data`，请求体及其中的 `file` 字段均必填。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/cs/config/import`

#### 请求参数

| 参数名           | 类型                 | 必填 | 参数描述                                                                                                               |
|---------------|--------------------|----|--------------------------------------------------------------------------------------------------------------------|
| `file`        | `file`    | **是**  | multipart 表单中的导入 ZIP 文件。                                                                                                          |
| `namespaceId` | `string` | 否  | Query 参数或 multipart 表单字段；导入配置所属命名空间 ID，默认值为 `public`。                                                                                       |
| `policy`      | `string` | 否  | Query 参数或 multipart 表单字段；冲突时可选 `ABORT`、`SKIP` 或 `OVERWRITE`，默认值为 `ABORT`。 |
| `srcUser`    | `string` | 否  | Query 参数或 multipart 表单字段；导入操作来源用户标识。                                                                                                       |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名         | 参数类型  | 描述         |
|-------------|-------|------------|
| `succCount` | `integer` | 导入成功的配置数量。 |
| `skipCount` | `integer` | 导入跳过的配置数量。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -vX POST "http://127.0.0.1:8080/v3/console/cs/config/import?namespaceId=test&policy=ABORT&srcUser=console" -F "file=@/path/to/test.zip" -F "namespaceId=test" -F "policy=ABORT" -F "srcUser=console"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "succCount": 2,
    "skipCount": 0
  }
}
```

### 2.11. 克隆配置

#### 接口描述

通过该接口，可以将所选或所查询的配置克隆到其他命名空间。

#### 起始版本

`3.0.0`

#### 请求方式

`POST`

请求体类型：`application/json`，请求体必填，为配置列表数组。每项使用 `cfgId`、`dataId`、`group`，与 Admin API 的克隆条目字段不同。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/cs/config/clone`

#### 请求参数

| 参数名              | 类型       | 必填    | 参数描述                                                                                                               |
|------------------|----------|-------|--------------------------------------------------------------------------------------------------------------------|
| `srcUser`        | `string` | 否     | 克隆操作来源用户标识。                                                                                                        |
| `namespaceId`    | `string` | 否     | 源配置所属命名空间 ID，默认值为 `public`。 |
| `targetNamespaceId` | `string` | **是** | 目标命名空间ID。                                                                                                           |
| `policy`         | `string` | 否     | 克隆策略，当导入的配置`dataId`和`groupName`相同，存在冲突时，所进行的克隆策略。可选值有`ABORT(终止克隆)`,`SKIP(跳过冲突配置)`,`OVERWRITE(覆盖冲突配置)`。默认值为`ABORT`。 |
| `body[].cfgId` | `integer` | **是** | JSON 请求体中待克隆配置的 ID；每个有效条目都需要提供。 |
| `body[].dataId` | `string` | 否 | JSON 请求体中目标配置的 `dataId`；为空时沿用源配置值。 |
| `body[].group` | `string` | 否 | JSON 请求体中目标配置的分组；为空时沿用源配置值。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名         | 参数类型  | 描述         |
|-------------|-------|------------|
| `data` | `map<string, any>` | 克隆结果映射，以下字段说明当前返回的计数。 |
| `succCount` | `integer` | 成功克隆的配置数量。 |
| `skipCount` | `integer` | 克隆跳过的配置数量。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -H "Content-Type: application/json" -X POST "http://127.0.0.1:8080/v3/console/cs/config/clone?namespaceId=public&targetNamespaceId=target&policy=ABORT" -d "[{\"cfgId\":838029534438625280,\"dataId\":\"111\",\"group\":\"DEFAULT_GROUP\"},{\"cfgId\":838033747294031872,\"dataId\":\"qtc-user.yaml\",\"group\":\"DEFAULT_GROUP\"}]"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "succCount": 2,
    "skipCount": 0
  }
}
```

### 2.12. 停止配置BETA发布

:::note
只有在[发布配置](#22-发布配置)时设置了`Header`的`betaIps`后，将配置变更为BETA发布中的状态，调用此接口才能停止BETA发布状态。
:::

#### 接口描述

通过该接口，可以将配置从BETA发布状态停止，即回滚配置的Beta发布状态。

#### 起始版本

`3.0.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/cs/config/beta`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                      |
|---------------|----------|----|---------------------------|
| `dataId`      | `string` | 是  | 配置的`dataId`。              |
| `groupName`   | `string` | 是  | 配置的`groupName`。           |
| `namespaceId` | `string` | 否  | 配置所属的命名空间ID，默认值为`public`。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名 | 参数类型 | 描述 |
|-----|------|----|

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE "http://127.0.0.1:8080/v3/console/cs/config/beta?dataId=test&groupName=DEFAULT_GROUP"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 2.13. 查询配置Beta发布状态

:::note
只有在[发布配置](#22-发布配置)时设置了`Header`的`betaIps`后，将配置变更为BETA发布中的状态，调用此接口才能获取到配置详情。
:::

#### 接口描述

通过该接口，可以查询配置的BETA发布状态。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/cs/config/beta`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                      |
|---------------|----------|----|---------------------------|
| `dataId`      | `string` | 是  | 配置的`dataId`。              |
| `groupName`   | `string` | 是  | 配置的`groupName`。           |
| `namespaceId` | `string` | 否  | 配置所属的命名空间ID，默认值为`public`。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                | 参数类型     | 描述                                  |
|--------------------|----------|-------------------------------------|
| `data`             | `ConfigGrayInfo` | 灰度配置详情。 |
| `id`               | `string` | beta 配置的存储 ID，以字符串返回。 |
| `content`          | `string` | 灰度配置内容。 |
| `schema`           | `string` | 配置的 Schema 内容，未设置时为空。 |
| `dataId`           | `string` | 配置的dataId。                          |
| `groupName`        | `string` | 配置的groupName。                       |
| `namespaceId`      | `string` | 配置所属的命名空间。                          |
| `desc`             | `string` | 配置描述。                               |
| `md5`              | `string` | 配置内容的MD5值。                          |
| `configTags`       | `string` | 配置的标签。                              |
| `encryptedDataKey` | `string` | 加密配置内容的密钥，使用配置加密插件时存在。              |
| `appName`          | `string` | 配置所属的应用名称。                          |
| `type`             | `string` | 配置类型。                               |
| `createTime`       | `integer` | 配置创建时间。                             |
| `modifyTime`       | `integer` | 配置修改时间。                             |
| `createUser`       | `string` | 配置创建人。                              |
| `createIp`         | `string` | 配置创建IP。                             |
| `grayName`         | `string` | 灰度发布规则名称, 固定为`beta`。                |
| `grayRule`         | `string` | 灰度发布规则，格式为JSON，其中的`expr`为beta的ip列表。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" "http://127.0.0.1:8080/v3/console/cs/config/beta?dataId=111&groupName=DEFAULT_GROUP"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "appName": "",
    "configTags": null,
    "content": "bbb11xxccc",
    "createIp": null,
    "createTime": 0,
    "createUser": "nacos",
    "dataId": "111",
    "desc": null,
    "encryptedDataKey": null,
    "grayName": "beta",
    "grayRule": "{\"type\":\"beta\",\"version\":\"1.0.0\",\"expr\":\"1.1.1.1\",\"priority\":2147483647}",
    "groupName": "DEFAULT_GROUP",
    "id": "873481464488923136",
    "md5": "2f080e5e21ba12bb8ca6894ac0fc5862",
    "modifyTime": 1741683449619,
    "namespaceId": "public",
    "type": null
  }
}
```

### 2.14. 查询配置发布历史

#### 接口描述

通过该接口，可以查询配置的发布历史。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/cs/history/list`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                      |
|---------------|----------|----|---------------------------|
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |
| `dataId`      | `string` | 是  | 配置的`dataId`。              |
| `groupName`   | `string` | 是  | 配置的`groupName`。           |
| `namespaceId` | `string` | 否  | 配置所属的命名空间ID，默认值为`public`。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                          | 参数类型     | 描述                                |
|------------------------------|----------|-----------------------------------|
| `totalCount`                 | `integer` | 历史记录的总数。                          |
| `pageNumber`                 | `integer` | 当前页码，起始为`1`。                      |
| `pagesAvailable`             | `integer` | 可用页码。                             |
| `data`                       | `Page<ConfigHistoryBasicInfo>` | 配置历史分页结果。 |
| `pageItems`                  | `array<ConfigHistoryBasicInfo>` | 历史记录列表。 |
| `pageItems`[i].`id`          | `string` | 历史记录的ID。                          |
| `pageItems`[i].`dataId`      | `string` | 配置的dataId。                        |
| `pageItems`[i].`groupName`   | `string` | 配置的groupName。                     |
| `pageItems`[i].`namespaceId` | `string` | 配置所属的命名空间。                        |
| `pageItems`[i].`appName`     | `string` | 配置所属的appName。                     |
| `pageItems`[i].`opType`      | `string` | 操作类型，`I`为插入、`U`为更新、`D`为删除。        |
| `pageItems`[i].`publishType` | `string` | 发布类型，`formal`为普通发布，`gray`为beta发布。 |
| `pageItems`[i].`srcIp`       | `string` | 发布的来源IP。                          |
| `pageItems`[i].`srcUser`     | `string` | 发布的用户，仅在开启鉴权并登录用户后才发布配置才存在。       |
| `pageItems`[i].`createTime`  | `integer` | 配置创建时间。                           |
| `pageItems`[i].`modifyTime`  | `integer` | 配置修改时间。                           |

提交说明的空白处理、历史操作语义及版本适用条件见[发布操作的提交说明](../user/config/publish-query-listen.md#发布操作的提交说明)。

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" "http://127.0.0.1:8080/v3/console/cs/history/list?pageNo=1&pageSize=10&dataId=111&groupName=DEFAULT_GROUP"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "pageItems": [
      {
        "appName": "",
        "createTime": 1272988800000,
        "dataId": "111",
        "groupName": "DEFAULT_GROUP",
        "id": "18",
        "md5": null,
        "modifyTime": 1741683760489,
        "namespaceId": "public",
        "opType": "D         ",
        "publishType": "gray",
        "srcIp": "127.0.0.1",
        "srcUser": "nacos",
        "type": null
      },
      {
        "appName": "",
        "createTime": 1272988800000,
        "dataId": "111",
        "groupName": "DEFAULT_GROUP",
        "id": "17",
        "md5": null,
        "modifyTime": 1741683449619,
        "namespaceId": "public",
        "opType": "I         ",
        "publishType": "gray",
        "srcIp": "0:0:0:0:0:0:0:1",
        "srcUser": "nacos",
        "type": null
      },
      {
        "appName": "",
        "createTime": 1272988800000,
        "dataId": "111",
        "groupName": "DEFAULT_GROUP",
        "id": "7",
        "md5": null,
        "modifyTime": 1741682102157,
        "namespaceId": "public",
        "opType": "I         ",
        "publishType": "formal",
        "srcIp": "0:0:0:0:0:0:0:1",
        "srcUser": "nacos",
        "type": null
      }
    ],
    "pageNumber": 1,
    "pagesAvailable": 1,
    "totalCount": 3
  }
}
```

### 2.15. 查询配置的某次历史变更记录

#### 接口描述

通过该接口，可以查询配置的某次历史变更记录。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/cs/history`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                      |
|---------------|----------|----|---------------------------|
| `nid`         | `integer` | 是  | 历史记录的ID。                  |
| `dataId`      | `string` | 是  | 配置的dataId。                
| `groupName`   | `string` | 是  | 配置的groupName。             |
| `namespaceId` | `string` | 否  | 配置所属的命名空间ID，默认值为`public`。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名           | 参数类型         | 描述                                                                          |
|---------------|--------------|-----------------------------------------------------------------------------|
| `data`        | `ConfigHistoryDetailInfo` | 配置历史详情。 |
| `id`          | `string` | 历史记录的 ID，以字符串返回。 |
| `schema`      | `string` | 该历史版本的配置 Schema 内容。 |
| `dataId`      | `string` | 配置的dataId。                                                                  |
| `groupName`   | `string` | 配置的groupName。                                                               |
| `namespaceId` | `string` | 配置所属的命名空间。                                                                  |
| `content`     | `string` | 该历史版本的配置内容。 |
| `appName`     | `string` | 配置所属的appName。                                                               |
| `opType`      | `string` | 操作类型，`I`为插入、`U`为更新、`D`为删除。                                                  |
| `publishType` | `string` | 发布类型，`formal`为普通发布，`gray`为beta发布。                                           |
| `changeMessage` | `string` | 所选历史记录对应操作的提交说明，可为空；不是生成历史内容快照时的说明。 |
| `srcIp`       | `string` | 发布的来源IP。                                                                    |
| `srcUser`     | `string` | 发布的用户，仅在开启鉴权并登录用户后才发布配置才存在。                                                 |
| `createTime`  | `integer` | 配置创建时间。                                                                     |
| `modifyTime`  | `integer` | 配置修改时间。                                                                     |
| `grayName`    | `string` | 灰度发布规则名称, 固定为`beta`。                                                        |
| `extInfo`     | `string` | JSON 编码的扩展信息字符串，目前包括`src_user`、`type`、`c_desc`，若`publishType`为`gray`, 其中还包括`grayRule`。 |

提交说明的空白处理、历史操作语义及版本适用条件见[发布操作的提交说明](../user/config/publish-query-listen.md#发布操作的提交说明)。

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" "http://127.0.0.1:8080/v3/console/cs/history?dataId=111&groupName=DEFAULT_GROUP&nid=7"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "appName": "",
    "content": "bbb11xx",
    "createTime": 1272988800000,
    "dataId": "111",
    "encryptedDataKey": "",
    "extInfo": "{\"src_user\":\"nacos\",\"type\":\"text\",\"c_desc\":\"111\"}",
    "grayName": "",
    "groupName": "DEFAULT_GROUP",
    "id": "7",
    "md5": "7d37afdb0b04d958d529bcb6de44fa71",
    "modifyTime": 1741682102157,
    "namespaceId": "public",
    "opType": "I         ",
    "publishType": "formal",
    "srcIp": "0:0:0:0:0:0:0:1",
    "srcUser": "nacos",
    "type": null
  }
}
```

### 2.16. 查询配置最新状态的前一次变更历史

#### 接口描述

通过该接口，可以查询配置最新状态的前一次变更历史。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/cs/history/previous`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                      |
|---------------|----------|----|---------------------------|
| `id`          | `integer` | 是  | 配置的存储ID。                  |
| `dataId`      | `string` | 是  | 配置的dataId。                |
| `groupName`   | `string` | 是  | 配置的groupName。             |
| `namespaceId` | `string` | 否  | 配置所属的命名空间ID，默认值为`public`。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名           | 参数类型         | 描述                                                                          |
|---------------|--------------|-----------------------------------------------------------------------------|
| `data`        | `ConfigHistoryDetailInfo` | 配置历史详情。 |
| `id`          | `string` | 历史记录的 ID，以字符串返回。 |
| `schema`      | `string` | 该历史版本的配置 Schema 内容。 |
| `dataId`      | `string` | 配置的dataId。                                                                  |
| `groupName`   | `string` | 配置的groupName。                                                               |
| `namespaceId` | `string` | 配置所属的命名空间。                                                                  |
| `content`     | `string` | 该历史版本的配置内容。 |
| `appName`     | `string` | 配置所属的appName。                                                               |
| `opType`      | `string` | 操作类型，`I`为插入、`U`为更新、`D`为删除。                                                  |
| `publishType` | `string` | 发布类型，`formal`为普通发布，`gray`为beta发布。                                           |
| `changeMessage` | `string` | 所选历史记录对应操作的提交说明，可为空；不是生成历史内容快照时的说明。 |
| `srcIp`       | `string` | 发布的来源IP。                                                                    |
| `srcUser`     | `string` | 发布的用户，仅在开启鉴权并登录用户后才发布配置才存在。                                                 |
| `createTime`  | `integer` | 配置创建时间。                                                                     |
| `modifyTime`  | `integer` | 配置修改时间。                                                                     |
| `grayName`    | `string` | 灰度发布规则名称, 固定为`beta`。                                                        |
| `extInfo`     | `string` | JSON 编码的扩展信息字符串，目前包括`src_user`、`type`、`c_desc`，若`publishType`为`gray`, 其中还包括`grayRule`。 |

提交说明的空白处理、历史操作语义及版本适用条件见[发布操作的提交说明](../user/config/publish-query-listen.md#发布操作的提交说明)。

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" "http://127.0.0.1:8080/v3/console/cs/history/previous?id=838029534438625280&dataId=111&groupName=DEFAULT_GROUP"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "appName": "",
    "content": "bbb11xx",
    "createTime": 1272988800000,
    "dataId": "111",
    "encryptedDataKey": "",
    "extInfo": "{\"src_user\":\"nacos\",\"type\":\"text\",\"c_desc\":\"111\"}",
    "grayName": "",
    "groupName": "DEFAULT_GROUP",
    "id": "7",
    "md5": "7d37afdb0b04d958d529bcb6de44fa71",
    "modifyTime": 1741682102157,
    "namespaceId": "public",
    "opType": "I         ",
    "publishType": "formal",
    "srcIp": "0:0:0:0:0:0:0:1",
    "srcUser": "nacos",
    "type": null
  }
}
```

### 2.17. 查询命名空间下的配置列表

#### 接口描述

通过该接口，可以查询命名空间下的配置列表，仅查询dataId和groupName，用于配置历史UI的下拉选择。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/cs/history/configs`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                      |
|---------------|----------|----|---------------------------|
| `namespaceId` | `string` | **是** | 配置所属的命名空间ID，默认值为`public`。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名         | 参数类型     | 描述            |
|-------------|----------|---------------|
| `dataId`    | `string` | 配置的dataId。    |
| `groupName` | `string` | 配置的groupName。 |

> 其他字段均无用。

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" "http://127.0.0.1:8080/v3/console/cs/history/configs?namespaceId=public"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "appName": "",
      "createTime": 0,
      "dataId": "111",
      "groupName": "DEFAULT_GROUP",
      "id": "0",
      "md5": null,
      "modifyTime": 1741682102161,
      "namespaceId": "public",
      "type": "text"
    },
    {
      "appName": "",
      "createTime": 0,
      "dataId": "qtc-user.yaml",
      "groupName": "DEFAULT_GROUP",
      "id": "0",
      "md5": null,
      "modifyTime": 1741682291519,
      "namespaceId": "public",
      "type": "text"
    }
  ]
}
```

## 3. 服务管理

### 3.1. 创建服务

#### 接口描述

通过该接口，可以创建一个空服务。

#### 起始版本

`3.0.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ns/service`

#### 请求参数

| 参数名                | 类型                    | 必填 | 参数描述                                                   |
|--------------------|-----------------------|----|--------------------------------------------------------|
| `serviceName`      | `string` | 是  | 服务名。                                                   |
| `groupName`        | `string` | 否  | 服务所属的groupName，默认值为`DEFAULT_GROUP`。                    |
| `namespaceId`      | `string` | 否  | 服务所属的命名空间ID，默认值为`public`。                              |
| `protectThreshold` | `number` | 否  | 服务的防护阈值，默认值为`0.0`。                                     |
| `selector`         | `string` | 否  | 服务的路由选择器，默认值为`{"type":"none"}`，无选择器，另外还支持通过label 进行路由。 |
| `metadata`         | `string` | 否  | 服务的元数据，默认值为`{}`。                                       |
| `ephemeral`        | `boolean` | 否  | 服务是否临时，默认值为`false`即持久化服务。                              |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述             |
|--------|----------|----------------|
| `data` | `string` | 创建成功时，固定为`ok`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST "http://127.0.0.1:8080/v3/console/ns/service" -d "serviceName=test&groupName=DEFAULT_GROUP&namespaceId=public"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 3.2. 删除服务

:::note
此接口为删除服务，而不是删除服务实例（服务提供者），且当服务下还有服务实例存在时，服务会无法删除。
:::

#### 接口描述

通过该接口，可以删除一个服务。

#### 起始版本

`3.0.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ns/service`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                                |
|---------------|----------|----|-------------------------------------|
| `serviceName` | `string` | 是  | 服务名。                                |
| `groupName`   | `string` | 否  | 服务所属的groupName，默认值为`DEFAULT_GROUP`。 |
| `namespaceId` | `string` | 否  | 服务所属的命名空间ID，默认值为`public`。           |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述             |
|--------|----------|----------------|
| `data` | `string` | 删除成功时，固定为`ok`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE "http://127.0.0.1:8080/v3/console/ns/service?serviceName=test&groupName=DEFAULT_GROUP&namespaceId=public"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 3.3. 更新服务元数据

#### 接口描述

通过该接口，可以更新一个服务的元数据。仅能更新服务的元数据，如`metadata`、`selector`
等。服务的serviceName、groupName、namespaceId等不能更新。

#### 起始版本

`3.0.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ns/service`

#### 请求参数

| 参数名                | 类型                    | 必填 | 参数描述                                                   |
|--------------------|-----------------------|----|--------------------------------------------------------|
| `serviceName`      | `string` | 是  | 服务名。                                                   |
| `groupName`        | `string` | 否  | 服务所属的groupName，默认值为`DEFAULT_GROUP`。                    |
| `namespaceId`      | `string` | 否  | 服务所属的命名空间ID，默认值为`public`。                              |
| `protectThreshold` | `number` | 否  | 服务的防护阈值，默认值为`0.0`。                                     |
| `ephemeral`        | `boolean` | 否  | 是否临时实例，如 `true`/`false`。                                  |
| `selector`         | `string` | 否  | 服务的路由选择器，默认值为`{"type":"none"}`，无选择器，另外还支持通过label 进行路由。 |
| `metadata`         | `string` | 否  | 服务的元数据，默认值为`{}`。                                       |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述             |
|--------|----------|----------------|
| `data` | `string` | 更新成功时，固定为`ok`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT "http://127.0.0.1:8080/v3/console/ns/service" -d "serviceName=test&groupName=DEFAULT_GROUP&namespaceId=public&protectThreshold=0"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 3.4. 获取支持的服务路由选择器类型列表

#### 接口描述

通过该接口，可以获取支持的服务路由选择器类型列表，用于控制台UI在创建和更新服务时，选择对应的路由选择器类型的下拉选择框。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

任意有效鉴权身份信息。

#### 请求URL

`/v3/console/ns/service/selector/types`

#### 请求参数

无

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名     | 参数类型     | 描述                  |
|---------|----------|---------------------|
| `label` | `string` | 通过label表达式进行路由选择过滤。 |
| `none`  | `string` | 无选择器。               |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET "http://127.0.0.1:8080/v3/console/ns/service/selector/types"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": [
    "label",
    "none"
  ]
}
```

### 3.5. 查询服务列表

#### 接口描述

通过该接口，可以查询指定命名空间下的服务列表。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ns/service/list`

#### 请求参数

| 参数名                  | 类型        | 必填 | 参数描述                              |
|----------------------|-----------|----|-----------------------------------|
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |
| `serviceNameParam`   | `string` | 否  | 服务名的pattern，为空时查询所有服务。            |
| `groupNameParam`     | `string` | 否  | 服务所属的groupName的pattern，为空时查询所有服务。 |
| `namespaceId`        | `string` | 否  | 服务所属的命名空间ID。                      |
| `ignoreEmptyService` | `boolean` | 否  | 是否仅返回有实例的服务，默认为`false`，即查询空服务。    |
| `withInstances`      | `boolean` | 否  | 是否返回服务的实例详情，默认为`false`。           |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                                   | 参数类型     | 描述           |
|---------------------------------------|----------|--------------|
| `totalCount`                          | `integer` | 符合条件的服务的总数。  |
| `pageNumber`                          | `integer` | 当前页码，起始为`1`。 |
| `pagesAvailable`                      | `integer` | 可用页码。        |
| `pageItems`                           | `array`   | 服务列表。        |
| `pageItems`[i].`name`                 | `string` | 服务名。         |
| `pageItems`[i].`groupName`            | `string` | 服务的分组名。      |
| `pageItems`[i].`clusterCount`         | `string` | 服务下的集群数量。    |
| `pageItems`[i].`ipCount`              | `string` | 服务下的实例数量。    |
| `pageItems`[i].`healthyInstanceCount` | `string` | 服务下的健康实例数量。  |
| `pageItems`[i].`triggerFlag`          | `string` | 是否触发了服务的保护。  |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET "http://127.0.0.1:8080/v3/console/ns/service/list?pageNo=1&pageSize=10&namespaceId=public"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "pageItems": [
      {
        "clusterCount": 1,
        "groupName": "DEFAULT_GROUP",
        "healthyInstanceCount": 1,
        "ipCount": 1,
        "name": "com.test.SyncCallbackService",
        "triggerFlag": "false"
      },
      {
        "clusterCount": 1,
        "groupName": "DEFAULT_GROUP",
        "healthyInstanceCount": 0,
        "ipCount": 1,
        "name": "test",
        "triggerFlag": "true"
      }
    ],
    "pageNumber": 1,
    "pagesAvailable": 1,
    "totalCount": 2
  }
}
```

### 3.6. 查询服务的订阅者列表

#### 接口描述

通过该接口，可以查询指定服务下的订阅者列表。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ns/service/subscribers`

#### 请求参数

| 参数名           | 类型        | 必填 | 参数描述                                |
|---------------|-----------|----|-------------------------------------|
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |
| `serviceName`  | `string` | 是  | 服务名。                                |
| `groupName`    | `string` | 否  | 服务所属的groupName，默认值为`DEFAULT_GROUP`。 |
| `namespaceId`  | `string` | 否  | 服务所属的命名空间ID，默认值为`public`。           |
| `aggregation`  | `boolean` | 否  | 是否聚合查询。                             |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                          | 参数类型      | 描述                   |
|------------------------------|-----------|----------------------|
| `totalCount`                 | `integer` | 符合条件的服务的总数。          |
| `pageNumber`                 | `integer` | 当前页码，起始为`1`。         |
| `pagesAvailable`             | `integer` | 可用页码。                |
| `pageItems`                  | `array`    | 服务列表。                |
| `pageItems`[i].`ip`          | `string` | 订阅者IP。               |
| `pageItems`[i].`port`        | `integer` | 订阅者端口。               |
| `pageItems`[i].`address`     | `string` | 订阅者地址, 一般为`ip:port`。 | 
| `pageItems`[i].`agent`       | `string` | 订阅者客户端版本。            |
| `pageItems`[i].`appName`     | `string` | 订阅者所属应用。             |
| `pageItems`[i].`namespaceId` | `string` | 订阅者所属命名空间。           |
| `pageItems`[i].`groupName`   | `string` | 订阅的分组名。              |
| `pageItems`[i].`serviceName` | `string` | 订阅的服务名。              |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET "http://127.0.0.1:8080/v3/console/ns/service/subscribers?pageNo=1&pageSize=10&serviceName=test&groupName=DEFAULT_GROUP"
```

* 返回示例

```json
{
  "code": 0,
  "data": {
    "pageItems": [
      {
        "address": "127.0.0.1:0",
        "agent": "Nacos-Java-Client:v3.0.0-BETA",
        "appName": "unknown",
        "groupName": "DEFAULT_GROUP",
        "ip": "127.0.0.1",
        "namespaceId": "public",
        "port": 0,
        "serviceName": "test"
      }
    ],
    "pageNumber": 1,
    "pagesAvailable": 1,
    "totalCount": 1
  },
  "message": "success"
}
```

### 3.7. 查询服务详情

#### 接口描述

通过该接口，可以查询指定服务详情。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ns/service`

#### 请求参数

| 参数名           | 类型       | 必填 | 参数描述                                |
|---------------|----------|----|-------------------------------------|
| `serviceName` | `string` | 是  | 服务名。                                |
| `groupName`   | `string` | 否  | 服务所属的groupName，默认值为`DEFAULT_GROUP`。 |
| `namespaceId` | `string` | 否  | 服务所属的命名空间ID，默认值为`public`。           |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                                                 | 参数类型         | 描述                                   |
|-----------------------------------------------------|--------------|--------------------------------------|
| `data` | `ServiceDetailInfo` | 服务详情。 |
| `namespaceId`                                       | `string` | 服务所属的namespaceId。                    |
| `groupName`                                         | `string` | 服务所属的groupName。                      |
| `serviceName`                                       | `string` | 服务名。                                 |
| `ephemeral`                                         | `boolean` | 服务的持久化属性，`true`为临时服务，`false`为持久化服务。  |
| `protectThreshold`                                  | `number` | 服务防护阈值。                              |
| `selector`                                          | `Selector` | 服务选择器。                               |
| `metadata`                                          | `map<string, string>` | 服务元数据。                               |
| `clusterMap`                                        | `map<string, ClusterInfo>` | 服务集群列表, key为cluster的名称，value为集群详细信息。 |
| `clusterMap`.$ClusterName.`clusterName`             | `string` | 集群名。                                 |
| `clusterMap`.$ClusterName.`healthChecker`           | `AbstractHealthChecker` | 健康检查器。                               |
| `clusterMap`.$ClusterName.`healthyCheckPort`        | `integer` | 健康检查端口。                              |
| `clusterMap`.$ClusterName.`useInstancePortForCheck` | `boolean` | 是否使用所注册的实例的`IP:Port`进行健康检查。          |
| `clusterMap`.$ClusterName.`metadata`                | `map<string, string>` | 集群元数据。                               |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET "http://127.0.0.1:8080/v3/console/ns/service?serviceName=test"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "clusterMap": {
      "DEFAULT": {
        "clusterName": "DEFAULT",
        "healthChecker": {
          "type": "TCP"
        },
        "healthyCheckPort": 80,
        "hosts": null,
        "metadata": {},
        "useInstancePortForCheck": true
      }
    },
    "ephemeral": false,
    "groupName": "DEFAULT_GROUP",
    "metadata": {},
    "namespaceId": "public",
    "protectThreshold": 0.0,
    "selector": {
      "contextType": "NONE",
      "type": "none"
    },
    "serviceName": "test"
  }
}
```

### 3.8. 更新服务集群元数据

#### 接口描述

通过该接口，可以更新指定服务集群的元数据。

#### 起始版本

`3.0.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ns/service/cluster`

#### 请求参数

| 参数名                     | 类型                    | 必填 | 参数描述                                |
|-------------------------|-----------------------|----|-------------------------------------|
| `clusterName`           | `string` | 是  | 集群名。                                |
| `serviceName`           | `string` | 是  | 服务名。                                |
| `checkPort`             | `integer` | 是  | 健康检查端口。                             |
| `useInstancePort4Check` | `boolean` | 是  | 是否使用所注册的实例的`IP:Port`进行健康检查。         |
| `healthChecker`         | `string` | 是  | 健康检查器。                              |
| `groupName`             | `string` | 否  | 服务所属的groupName，默认值为`DEFAULT_GROUP`。 |
| `namespaceId`           | `string` | 否  | 服务所属的命名空间ID，默认值为`public`。           |
| `metadata`              | `string` | 否  | 服务元数据。                              |

> `healthChecker`参数为健康检查器的JSON字符串，目前支持三种健康检查器：
> 1. `None`: 无健康检查，`{"type":"NONE"}`
> 2. `TCP`: TCP端口检查，`{"type":"TCP"}`
> 3. `HTTP`: HTTP端口检查，`{"type":"HTTP","path":"/liveness","headers":"health"}`, 其中`path`为HTTP的uri，`headers`
     为HTTP请求头。

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述             |
|--------|----------|----------------|
| `data` | `string` | 更新成功时，固定为`ok`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT "http://127.0.0.1:8080/v3/console/ns/service/cluster" -d "serviceName=test&clusterName=DEFAULT&checkPort=80&useInstancePort4Check=true&healthChecker={\"type\":\"none\"}"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 3.9. 查询服务的实例列表

#### 接口描述

通过该接口，可以查询指定服务的实例列表。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ns/instance/list`

#### 请求参数

| 参数名           | 类型        | 必填 | 参数描述                                |
|---------------|-----------|----|-------------------------------------|
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |
| `serviceName` | `string` | 是  | 服务名。                                |
| `groupName`   | `string` | 否  | 服务所属的groupName，默认值为`DEFAULT_GROUP`。 |
| `namespaceId`  | `string` | 否  | 服务所属的命名空间ID，默认值为`public`。           |
| `clusterName`  | `string` | 否  | 集群名，不传则查询所有集群的实例。                      |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                          | 参数类型                  | 描述                                    |
|------------------------------|-----------------------|---------------------------------------|
| `totalCount`                 | `integer` | 符合条件的实例的总数。                           |
| `pageNumber`                 | `integer` | 当前页码，起始为`1`。                          |
| `pagesAvailable`             | `integer` | 可用页码。                                 |
| `pageItems`                  | `array`                | 实例列表。                                 |
| `pageItems`[i].`instanceId`  | `string` | 实例ID。                                 |
| `pageItems`[i].`ip`          | `string` | 实例IP。                                 |
| `pageItems`[i].`port`        | `integer` | 实例端口。                                 |
| `pageItems`[i].`weight`      | `number` | 实例权重。                                 |
| `pageItems`[i].`healthy`     | `boolean` | 实例是否健康。                               |
| `pageItems`[i].`enabled`     | `boolean` | 实例是否已上线。                              |
| `pageItems`[i].`ephemeral`   | `boolean` | 实例是否临时。                               |
| `pageItems`[i].`clusterName` | `string` | 实例所属集群。                               |
| `pageItems`[i].`serviceName` | `string` | 实例所属服务，格式为`groupName`@@`serviceName`。 |
| `pageItems`[i].`metadata`    | `map<string, string>` | 实例元数据。                                |

:::note
关于心跳的参数`instanceHeartBeatInterval`, `instanceHeartBeatTimeOut`和`ipDeleteTimeout`
用于兼容1.X客户端的心跳模式数据，后续版本可能会移除对1.X客户端的支持，届时这3个参数将被废弃。
:::

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET "http://127.0.0.1:8080/v3/console/ns/instance/list?&serviceName=test&clusterName=DEFAULT&groupName=DEFAULT_GROUP&pageSize=10&pageNo=1"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "pageItems": [
      {
        "clusterName": "DEFAULT",
        "enabled": true,
        "ephemeral": false,
        "healthy": false,
        "instanceHeartBeatInterval": 5000,
        "instanceHeartBeatTimeOut": 15000,
        "instanceId": "1.1.1.1#3306#DEFAULT#DEFAULT_GROUP@@test",
        "instanceIdGenerator": "simple",
        "ip": "1.1.1.1",
        "ipDeleteTimeout": 30000,
        "metadata": {},
        "port": 3306,
        "serviceName": "DEFAULT_GROUP@@test",
        "weight": 1.0
      }
    ],
    "pageNumber": 1,
    "pagesAvailable": 1,
    "totalCount": 1
  }
}
```

### 3.10. 更新实例元数据

#### 接口描述

通过该接口，可以更新指定服务的实例元数据，包括权重和上下线状态；无法更新实例的服务名、分组名、命名空间、IP及端口。

#### 起始版本

`3.0.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ns/instance`

#### 请求参数

| 参数名           | 类型                    | 必填 | 参数描述                                |
|---------------|-----------------------|----|-------------------------------------|
| `serviceName` | `string` | 是  | 服务名。                                |
| `ip`          | `string` | 是  | 实例IP。                               |
| `port`        | `integer` | 是  | 实例端口。                               |
| `groupName`   | `string` | 否  | 服务所属的groupName，默认值为`DEFAULT_GROUP`。 |
| `namespaceId` | `string` | 否  | 服务所属的命名空间ID，默认值为`public`。           |
| `clusterName` | `string` | 否  | 实例所属集群, 默认值为`DEFAULT`。              |
| `ephemeral`   | `boolean` | 否  | 实例是否临时，默认值为`true`。                  |
| `weight`      | `number` | 否  | 实例权重。                               |
| `healthy`     | `boolean` | 否  | 实例健康状态。                             |
| `enabled`     | `boolean` | 否  | 实例是否已上线。                            |
| `metadata`    | `string` | 否  | 实例元数据。                              |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述             |
|--------|----------|----------------|
| `data` | `string` | 更新成功时，固定为`ok`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT "http://127.0.0.1:8080/v3/console/ns/instance" -d 'serviceName=test&clusterName=DEFAULT&groupName=DEFAULT_GROUP&ip=1.1.1.1&port=3306&ephemeral=true&weight=100&enabled=false&metadata=%7B%22%E5%95%A6%E5%95%A6%E5%95%A6%26%E5%95%B5%E5%95%B5%E5%95%B5%22%3A%22xxx%22%7D'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 3.11. 删除持久化实例

#### 接口描述

通过该接口，可以删除指定服务下的**持久化实例**。该接口仅支持删除`ephemeral=false`的实例，不支持删除临时实例。

#### 起始版本

`3.2.2`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ns/instance`

#### 请求参数

| 参数名        | 类型      | 必填 | 参数描述                                       |
| ------------- | --------- | ---- | ---------------------------------------------- |
| `serviceName` | `string`  | 是   | 服务名。                                       |
| `ip`          | `string`  | 是   | 实例IP。                                       |
| `port`        | `integer` | 是   | 实例端口。                                     |
| `groupName`   | `string`  | 否   | 服务所属的groupName，默认值为`DEFAULT_GROUP`。 |
| `namespaceId` | `string`  | 否   | 服务所属的命名空间ID，默认值为`public`。       |
| `clusterName` | `string`  | 否   | 实例所属集群, 默认值为`DEFAULT`。              |
| `ephemeral`   | `boolean` | 否   | 实例是否临时，仅支持传入`false`，默认值为`false`。 |
| `healthy`     | `boolean` | 否   | 实例是否健康。                              |
| `weight`      | `number`  | 否   | 实例权重。                                |
| `enabled`     | `boolean` | 否   | 实例是否可用。                              |
| `metadata`    | `string`  | 否   | 实例元数据，JSON 对象字符串。                   |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名 | 参数类型 | 描述                     |
| ------ | -------- | ------------------------ |
| `data` | `string` | 删除成功时，固定为`ok`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE "http://127.0.0.1:8080/v3/console/ns/instance?serviceName=test&clusterName=DEFAULT&groupName=DEFAULT_GROUP&ip=1.1.1.1&port=3306&ephemeral=false"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

## 4. MCP 管理

3.3 新增 MCP 统一生命周期接口（4.9～4.22），使用 `namespaceId + mcpName` 标识资源，版本操作另传精确的 `version`。新接入的管理流程建议使用草稿、提交和发布接口；4.1～4.5 保留原有兼容操作，创建及更新仍按其直接发布语义处理。状态转换与审核流程见 [AI 资源生命周期](../user/ai/ai-resource-lifecycle.md)。

新资源在内置可见性策略下默认为 `PUBLIC`，需要私有可见范围时通过 scope 接口设置；后续发布和更新会保留已有范围。以下是生命周期接口使用的响应模型，旧兼容接口仍返回各自的原有类型。

| 类型 | 字段说明 |
|------|----------|
| `McpServerVersionSummary` | `version`、`status`、`publishPipelineInfo`、`author`、`description`、`latest`、`createTime`、`updateTime` |
| `McpServerVersionDetail` | 包含摘要字段，以及下表列出的内容和资源信息 |

`McpServerVersionSummary.status` 为 `draft`、`reviewing`、`reviewed`、`online` 或 `offline`；`latest` 表示该版本是否为默认版本。`publishPipelineInfo` 为可选的审核结果 JSON 字符串，用于区分审核通过和拒绝；`createTime`、`updateTime` 为毫秒时间戳。

| 详情字段 | 类型 | 说明 |
|----------|------|------|
| `namespaceId` | `string` | 命名空间 ID。 |
| `mcpName` | `string` | MCP 服务名称。 |
| `serverSpecification` | `McpServerBasicInfo` | Server 定义，内容字段见 4.2 的 `serverSpecification` 说明。 |
| `toolSpecification` | `McpToolSpecification` | 工具定义及元数据。 |
| `resourceSpecification` | `McpResourceSpecification` | 资源及资源模板定义。 |
| `resourceStatus` | `string` | 资源启用状态：`enable` 或 `disable`。 |
| `owner` | `string` | 资源所有者。 |
| `scope` | `string` | 可见范围：`PUBLIC` 或 `PRIVATE`。 |
| `labels` | `map<string, string>` | 版本标签映射，包含服务端维护的 `latest`。 |
| `editingVersion` | `string` | 当前可编辑的工作版本。 |
| `reviewingVersion` | `string` | 当前审核中的版本。 |
| `onlineCount` | `integer` | 在线版本数量。 |
| `writable` | `boolean` | 当前调用方是否具备该资源的写权限。 |

### 4.1. 查询MCP服务的详情

#### 接口描述

通过该接口，可以查询托管在Nacos上指定MCP服务的服务的详细信息。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp`

#### 请求参数

| 参数名           | 参数类型     | 是否必填  | 描述                                       |
|---------------|----------|-------|------------------------------------------|
| `namespaceId` | `string` | 否     | MCP服务的命名空间ID，默认为`public`                 |
| `mcpId`       | `string` | 二选一必填 | 已弃用的兼容 ID；与 `mcpName` 至少提供一个，同时提供时必须指向同一资源。 |
| `mcpName`     | `string` | 二选一必填 | MCP 服务名称；新接入建议使用名称定位。 |
| `version`     | `string` | 否     | MCP服务的版本，未传入是返回最新版本                      |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                  | 参数类型                  | 描述                                                                                              |
|----------------------|-----------------------|-------------------------------------------------------------------------------------------------|
| `data` | `McpServerDetailInfo` | MCP 服务详情。 |
| `id`                 | `string` | MCP服务的ID，一般为UUID。                                                                               |
| `name`               | `string` | MCP服务名。                                                                                         |
| `namespaceId`        | `string` | MCP服务所属的命名空间ID。                                                                                 |
| `protocol`           | `string` | MCP的协议，如`stdio`,`sse`,`streamable`,`http`,`dubbo`等。                                             |
| `frontProtocol`      | `string` | MCP的前端暴露协议，一般是提供给协议转换器（如网关）使用，若无转换器，则与`protocol`相同，如`stdio`,`sse`,`streamable`,`http`,`dubbo`等。 |
| `description`        | `string` | MCP服务的描述。                                                                                       |
| `repository`         | `Repository` | MCP 服务的代码仓库，包含 `url`、`source`、`id` 和 `subfolder`。 |
| `versionDetail`      | `ServerVersionDetail`       | MCP服务所查询的版本信息。                                                                                  |
| `localServerConfig`  | `map<string, any>` | MCP服务若类型为**stdio**，存在此信息，记录本地MCP服务的启动信息；值可以是任意 JSON 类型。 |
| `remoteServerConfig` | `McpServerRemoteServiceConfig`  | MCP服务若类型为**非stdio**，存在此信息，记录远端服务的信息 。                                                           |
| `enabled`            | `boolean` | MCP服务是否启用。                                                                                      |
| `capabilities`       | `array<string>`                | MCP服务支持的能力类型，如`TOOL`,`PROMPT`,`RESOURCE`。                                                       |
| `backendEndpoints`   | `array<McpEndpointInfo>`                | MCP服务若类型为**非stdio**，存在此信息，记录访问远端服务的具体地址信息。                                                      |
| `toolSpec`           | `McpToolSpecification` | MCP服务支持的能力类型包含`TOOL`时，存在此信息，记录工具的详细配置信息。                                                        |
| `allVersions`        | `array<ServerVersionDetail>` | MCP服务的所有版本详情的列表。                                                                                |

其中`ServerVersionDetail`结构如下：

| 参数名            | 参数类型      | 描述               |
|----------------|-----------|------------------|
| `version`      | `string` | MCP服务的版本号。       |
| `release_date` | `string` | MCP服务的版本发布时间。    |
| `is_latest`    | `boolean` | MCP服务的版本是否为最新版本。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/mcp?namespaceId=public&mcpName=test&mcpId=d7a64724-a556-4fe4-82fa-e806d43e00dc'
```
* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": "",
    "name": "test",
    "protocol": "stdio",
    "frontProtocol": "stdio",
    "description": "ceshi",
    "repository": null,
    "versionDetail": {
      "version": "1.0.0",
      "release_date": "2025-05-22T06:40:37Z",
      "is_latest": true
    },
    "remoteServerConfig": null,
    "localServerConfig": {
      "test": {}
    },
    "enabled": true,
    "capabilities": [],
    "backendEndpoints": null,
    "toolSpec": null,
    "allVersions": [
      {
        "version": "1.0.0",
        "release_date": "2025-05-22T06:40:37Z",
        "is_latest": true
      }
    ],
    "namespaceId": "public"
  }
}
```

### 4.2. 更新MCP服务

#### 接口描述

通过该接口，可以更新托管在Nacos上的MCP服务。

#### 起始版本

`3.0.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp`

#### 请求参数

| 参数名                     | 参数类型         | 是否必填  | 描述                                                      |
|-------------------------|--------------|-------|---------------------------------------------------------|
| `namespaceId`           | `string` | 否     | MCP服务的命名空间ID，默认为`public`                                |
| `mcpName`               | `string` | 否 | `serverSpecification.name` 为空时使用的服务名称。 |
| `mcpId`                 | `string` | 否 | 已弃用的兼容 ID；`serverSpecification.id` 为空时使用。 |
| `latest`                | `boolean` | 否 | 是否更新为最新版本，默认 `true`。 |
| `serverSpecification`   | `string` | **是** | JSON 编码的 `McpServerBasicInfo`。 |
| `toolSpecification`     | `string` | 否     | MCP服务的工具描述详情                                            |
| `endpointSpecification` | `string` | 否 | JSON 编码的远端服务地址详情；非 `stdio` 协议时必须提供。 |
| `overrideExisting`      | `boolean` | 否     | MCP服务更新时是否覆盖原endpointSpecification，默认不覆盖，仅在非`stdio`协议时生效 |

其中`serverSpecification`、`toolSpecification`、`endpointSpecification`参数的详细内容如下：

> serverSpecification

| 参数名                  | 参数类型                  | 描述                                                                                              |
|----------------------|-----------------------|-------------------------------------------------------------------------------------------------|
| `id`                 | `string` | 已弃用的兼容 ID；可改用服务名称定位，同传时需指向同一资源。 |
| `name`               | `string` | MCP服务名。                                                                                         |
| `protocol`           | `string` | MCP的协议，如`stdio`,`sse`,`streamable`,`http`,`dubbo`等。                                             |
| `frontProtocol`      | `string` | MCP的前端暴露协议，一般是提供给协议转换器（如网关）使用，若无转换器，则与`protocol`相同，如`stdio`,`sse`,`streamable`,`http`,`dubbo`等。 |
| `description`        | `string` | MCP服务的描述。                                                                                       |
| `repository`         | `Repository` | MCP 服务的代码仓库，包含 `url`、`source`、`id` 和 `subfolder`。 |
| `versionDetail`      | `ServerVersionDetail`       | MCP服务的版本信息。                                                                                     |
| `version`            | `string` | MCP服务的简易版本版本信息，主要用于兼容，若已设置`versionDetail`,则该字段无效。                                               |    |
| `localServerConfig`  | `map<string, any>` | MCP服务若类型为**stdio**，存在此信息，记录本地MCP服务的启动信息；值可以是任意 JSON 类型。 |
| `remoteServerConfig` | `McpServerRemoteServiceConfig`  | MCP服务若类型为**非stdio**，存在此信息，记录远端服务的信息 。                                                           |
| `enabled`            | `boolean` | MCP服务是否启用。                                                                                      |
| `capabilities`       | `array<string>`                | MCP服务支持的能力类型，如`TOOL`,`PROMPT`,`RESOURCE`。                                                       |

其中`ServerVersionDetail`结构如下：

| 参数名            | 参数类型      | 描述               |
|----------------|-----------|------------------|
| `version`      | `string` | MCP服务的版本号。       |
| `release_date` | `string` | MCP服务的版本发布时间。    |
| `is_latest`    | `boolean` | MCP服务的版本是否为最新版本。 |

> toolSpecification

| 参数名               | 参数类型                       | 描述                                                                                      |
|-------------------|----------------------------|-----------------------------------------------------------------------------------------|
| `tools`           | `array<McpTool>`            | 该MCP Server所提供的工具列表，参考标准MCP协议中对于MCP Tool的定义                                             |
| `toolsMeta`       | `map<string, McpToolMeta>` | 该MCP Server所提供的工具的额外元数据信息，可用于扩展标准MCP协议中未定义但又使用中需要的信息。key为`McpTool`的`name`, value为拓展元数据。 |
| `securitySchemes` | `array<SecurityScheme>`     | MCP工具的安全方案，参考标准MCP协议。                                                                   |

其中`McpTool`结构如下：

| 参数名           | 参数类型                  | 描述                                            |
|---------------|-----------------------|-----------------------------------------------|
| `name`        | `string` | MCP 工具的名称                                     |
| `description` | `string` | MCP 工具的描述                                     |
| `inputSchema` | `map<string, any>` | MCP工具的入参 JSON Schema，参考标准MCP协议，包含类型、必填项和描述等；各 Schema 关键字的值可以是任意 JSON 类型。 |

其中`McpToolMeta` 结构如下：

| 参数名             | 参数类型                  | 描述                             |
|-----------------|-----------------------|--------------------------------|
| `invokeContext` | `map<string, string>` | MCP 工具调用时的上下文信息，如后端服务的`Path`等。 |
| `enabled`       | `boolean` | MCP工具是否启用。                     |
| `templates`     | `map<string, any>` | MCP工具的模板信息，用于协议转换时的参数映射；模板值可以是任意 JSON 类型。 |

其中`SecurityScheme` 结构如下：

| 参数名                 | 参数类型     | 描述                                                                                |
|---------------------|----------|-----------------------------------------------------------------------------------|
| `id`                | `string` | 安全方案的ID，将被MCP工具使用和引用。。                                                            |
| `type`              | `string` | 安全方案的类型。可能的值包括：`http`、`apiKey`、`localEnv`或其他自定义扩展。                                |
| `scheme`            | `string` | 安全方案的子方案类型。当 `type` 为 `http` 时使用。可能的值包括：`basic` 或 `bearer`。                       |
| `in`                | `string` | 安全方案的位置。可能的值有：`query`、`header`。                                                   |
| `name`              | `string` | 安全方案的名称。当 `type` 为 `apiKey` 或 `localEnv` 时使用。例如，`apiKey` 的密钥名称或 `localEnv` 的环境名称。 |
| `defaultCredential` | `string` | 当配置参数中未输入身份时的默认凭证。可选。                                                             |

> endpointSpecification

| 参数名    | 参数类型                  | 描述                                                                                                                               |
|--------|-----------------------|----------------------------------------------------------------------------------------------------------------------------------|
| `type` | `string` | MCP endpoint的后端服务类型，可选值`REF`和`DIRECT`.                                                                                           |
| `data` | `map<string, string>` | MCP endpoint的后端服务的实际数据， 根据`type`的不同，传入的参数不同，如`REF`传入的为`namespaceId`, `groupName` 和 `serviceName`；`DIRECT`传入的为`address` 和 `port`。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述         |
|--------|----------|------------|
| `data` | `string` | MCP服务更新结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/mcp' \
-d 'namespaceId=public' \
-d 'mcpName=test' \
-d 'serverSpecification={"protocol":"stdio","frontProtocol":"stdio","name":"test","id":"d7a64724-a556-4fe4-82fa-e806d43e00dc","description":"ceshi","versionDetail":{"version":"1.0.0"},"enabled":true,"localServerConfig":{"test":{}}}'
```
* 返回示例

```json
{
  "code" : 0,
  "message" : "success",
  "data" : "ok"
}
```

### 4.3. 创建MCP服务

#### 接口描述

通过该接口，可以创建托管在Nacos上的MCP服务，可以是存量API转换的MCP服务，也可以是MCP市场中的MCP服务。

#### 起始版本

`3.0.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp`

#### 请求参数

| 参数名                     | 参数类型         | 是否必填  | 描述                             |
|-------------------------|--------------|-------|--------------------------------|
| `namespaceId`           | `string` | 否     | MCP服务的命名空间ID，默认为`public`       |
| `mcpName`               | `string` | 否 | `serverSpecification.name` 为空时使用的服务名称；两处至少填写一个。 |
| `mcpId`                 | `string` | 否 | 已弃用的兼容 ID；`serverSpecification.id` 为空时使用。新建服务无需指定。 |
| `serverSpecification`   | `string` | **是** | JSON 编码的 `McpServerBasicInfo`。 |
| `toolSpecification`     | `string` | 否     | MCP服务的工具描述详情                   |
| `endpointSpecification` | `string` | 否 | JSON 编码的远端服务地址详情；非 `stdio` 协议时必须提供。 |

其中`serverSpecification`、`toolSpecification`、`endpointSpecification`参数的详细内容如下：

> serverSpecification

| 参数名                  | 参数类型                  | 描述                                                                                              |
|----------------------|-----------------------|-------------------------------------------------------------------------------------------------|
| `id`                 | `string` | MCP服务的ID，一般为UUID，无需传入，系统自动生成。                                                                   |
| `name`               | `string` | MCP服务名。                                                                                         |
| `protocol`           | `string` | MCP的协议，如`stdio`,`sse`,`streamable`,`http`,`dubbo`等。                                             |
| `frontProtocol`      | `string` | MCP的前端暴露协议，一般是提供给协议转换器（如网关）使用，若无转换器，则与`protocol`相同，如`stdio`,`sse`,`streamable`,`http`,`dubbo`等。 |
| `description`        | `string` | MCP服务的描述。                                                                                       |
| `repository`         | `Repository` | MCP 服务的代码仓库，包含 `url`、`source`、`id` 和 `subfolder`。 |
| `versionDetail`      | `ServerVersionDetail`       | MCP服务的版本信息。                                                                                     |
| `version`            | `string` | MCP服务的简易版本版本信息，主要用于兼容，若已设置`versionDetail`,则该字段无效。                                               |    |
| `localServerConfig`  | `map<string, any>` | MCP服务若类型为**stdio**，存在此信息，记录本地MCP服务的启动信息；值可以是任意 JSON 类型。 |
| `remoteServerConfig` | `McpServerRemoteServiceConfig`  | MCP服务若类型为**非stdio**，存在此信息，记录远端服务的信息 。                                                           |
| `enabled`            | `boolean` | MCP服务是否启用。                                                                                      |
| `capabilities`       | `array<string>`                | MCP服务支持的能力类型，如`TOOL`,`PROMPT`,`RESOURCE`。                                                       |

其中`ServerVersionDetail`结构如下：

| 参数名            | 参数类型      | 描述               |
|----------------|-----------|------------------|
| `version`      | `string` | MCP服务的版本号。       |
| `release_date` | `string` | MCP服务的版本发布时间。    |
| `is_latest`    | `boolean` | MCP服务的版本是否为最新版本。 |

> toolSpecification

| 参数名               | 参数类型                       | 描述                                                                                      |
|-------------------|----------------------------|-----------------------------------------------------------------------------------------|
| `tools`           | `array<McpTool>`            | 该MCP Server所提供的工具列表，参考标准MCP协议中对于MCP Tool的定义                                             |
| `toolsMeta`       | `map<string, McpToolMeta>` | 该MCP Server所提供的工具的额外元数据信息，可用于扩展标准MCP协议中未定义但又使用中需要的信息。key为`McpTool`的`name`, value为拓展元数据。 |
| `securitySchemes` | `array<SecurityScheme>`     | MCP工具的安全方案，参考标准MCP协议。                                                                   |

其中`McpTool`结构如下：

| 参数名           | 参数类型                  | 描述                                            |
|---------------|-----------------------|-----------------------------------------------|
| `name`        | `string` | MCP 工具的名称                                     |
| `description` | `string` | MCP 工具的描述                                     |
| `inputSchema` | `map<string, any>` | MCP工具的入参 JSON Schema，参考标准MCP协议，包含类型、必填项和描述等；各 Schema 关键字的值可以是任意 JSON 类型。 |

其中`McpToolMeta` 结构如下：

| 参数名             | 参数类型                  | 描述                             |
|-----------------|-----------------------|--------------------------------|
| `invokeContext` | `map<string, string>` | MCP 工具调用时的上下文信息，如后端服务的`Path`等。 |
| `enabled`       | `boolean` | MCP工具是否启用。                     |
| `templates`     | `map<string, any>` | MCP工具的模板信息，用于协议转换时的参数映射；模板值可以是任意 JSON 类型。 |

其中`SecurityScheme` 结构如下：

| 参数名                 | 参数类型     | 描述                                                                                |
|---------------------|----------|-----------------------------------------------------------------------------------|
| `id`                | `string` | 安全方案的ID，将被MCP工具使用和引用。。                                                            |
| `type`              | `string` | 安全方案的类型。可能的值包括：`http`、`apiKey`、`localEnv`或其他自定义扩展。                                |
| `scheme`            | `string` | 安全方案的子方案类型。当 `type` 为 `http` 时使用。可能的值包括：`basic` 或 `bearer`。                       |
| `in`                | `string` | 安全方案的位置。可能的值有：`query`、`header`。                                                   |
| `name`              | `string` | 安全方案的名称。当 `type` 为 `apiKey` 或 `localEnv` 时使用。例如，`apiKey` 的密钥名称或 `localEnv` 的环境名称。 |
| `defaultCredential` | `string` | 当配置参数中未输入身份时的默认凭证。可选。                                                             |

> endpointSpecification

| 参数名    | 参数类型                  | 描述                                                                                                                               |
|--------|-----------------------|----------------------------------------------------------------------------------------------------------------------------------|
| `type` | `string` | MCP endpoint的后端服务类型，可选值`REF`和`DIRECT`.                                                                                           |
| `data` | `map<string, string>` | MCP endpoint的后端服务的实际数据， 根据`type`的不同，传入的参数不同，如`REF`传入的为`namespaceId`, `groupName` 和 `serviceName`；`DIRECT`传入的为`address` 和 `port`。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述         |
|--------|----------|------------|
| `data` | `string` | 新建MCP服务的id。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/mcp' \
-d 'namespaceId=public' \
-d 'mcpName=test' \
-d 'serverSpecification={"protocol":"stdio","frontProtocol":"stdio","name":"test","id":"","description":"ceshi","versionDetail":{"version":"1.0.0"},"enabled":true,"localServerConfig":{"test":{}}}'
```
* 返回示例

```json
{
  "code" : 0,
  "message" : "success",
  "data" : "58e5b430-b16d-4f28-9334-edb64303dc23"
}
```

### 4.4. 删除MCP服务

#### 接口描述

通过该接口，可以删除托管在Nacos上的MCP服务。

#### 起始版本

`3.0.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp`

#### 请求参数

| 参数名           | 参数类型     | 是否必填  | 描述                                       |
|---------------|----------|-------|------------------------------------------|
| `namespaceId` | `string` | 否     | MCP服务的命名空间ID，默认为`public`                 |
| `mcpId`       | `string` | 二选一必填 | 已弃用的兼容 ID；与 `mcpName` 至少提供一个，同时提供时必须指向同一资源。 |
| `mcpName`     | `string` | 二选一必填 | MCP 服务名称；新接入建议使用名称定位。 |
| `version`     | `string` | 否     | MCP服务的版本，未传入是为最新版本                       |


#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述         |
|--------|----------|------------|
| `data` | `string` | MCP服务删除结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/mcp?namespaceId=public&mcpName=test&mcpId=d7a64724-a556-4fe4-82fa-e806d43e00dc'
```
* 返回示例

```json
{
  "code" : 0,
  "message" : "success",
  "data" : "ok"
}
```

### 4.5. 查询MCP服务的服务列表

#### 接口描述

通过该接口，可以查询托管在Nacos上的MCP服务的服务列表。

#### 起始版本

`3.0.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/list`

#### 请求参数

| 参数名           | 参数类型     | 是否必填  | 描述                                                     |
|---------------|----------|-------|--------------------------------------------------------|
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |
| `namespaceId` | `string` | 否     | MCP服务的命名空间ID，默认为`public`                               |
| `mcpName`     | `string`   | 否     | MCP服务的名字模版，为空时查询所有MCP服务，当`search`为`blur`时，可使用`*`进行模糊搜索 |
| `search`      | `string` | 否     | 搜索模式：`blur`（模糊）或 `accurate`（精确）。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                                           | 参数类型                  | 描述                                                                                              |
|-----------------------------------------------|-----------------------|-------------------------------------------------------------------------------------------------|
| `totalCount`                                  | `integer` | 符合条件的服务的总数。                                                                                     |
| `pageNumber`                                  | `integer` | 当前页码，起始为`1`。                                                                                    |
| `pagesAvailable`                              | `integer` | 可用页码。                                                                                           |
| `pageItems`                                   | `array<McpServerBasicInfo>`                | 服务列表。                                                                                           |
| `pageItems`[i].`id`                           | `string` | MCP服务的ID，一般为UUID。                                                                               |
| `pageItems`[i].`name`                         | `string` | MCP服务名。                                                                                         |
| `pageItems`[i].`protocol`                     | `string` | MCP的协议，如`stdio`,`sse`,`streamable`,`http`,`dubbo`等。                                             |
| `pageItems`[i].`frontProtocol`                | `string` | MCP的前端暴露协议，一般是提供给协议转换器（如网关）使用，若无转换器，则与`protocol`相同，如`stdio`,`sse`,`streamable`,`http`,`dubbo`等。 |
| `pageItems`[i].`description`                  | `string` | MCP服务的描述。                                                                                       |
| `pageItems`[i].`repository`                   | `string` | MCP服务的存储仓库。                                                                                     |                                                                                          |
| `pageItems`[i].`versionDetail`                | `ServerVersionDetail`       | MCP服务当前最新的版本信息。                                                                                 |
| `pageItems`[i].`localServerConfig`            | `map<string, any>` | MCP服务若类型为**stdio**，存在此信息，记录本地MCP服务的启动信息；值可以是任意 JSON 类型。 |
| `pageItems`[i].`remoteServerConfig`           | `McpServerRemoteServiceConfig`  | MCP服务若类型为**非stdio**，存在此信息，记录远端服务的信息 。                                                           |
| `pageItems`[i].`latestPublishedVersion`       | `string` | MCP服务最新版本的版本号。                                                                                  |
| `pageItems`[i].`versionDetails`               | `array<ServerVersionDetail>` | MCP服务版本详情的列表。                                                                                   |
| `pageItems`[i].`capabilities`                 | `array<string>`                | MCP服务支持的能力类型，如`TOOL`,`PROMPT`,`RESOURCE`。                                                       |

其中`ServerVersionDetail`结构如下：

| 参数名            | 参数类型      | 描述               |
|----------------|-----------|------------------|
| `version`      | `string` | MCP服务的版本号。       |
| `release_date` | `string` | MCP服务的版本发布时间。    |
| `is_latest`    | `boolean` | MCP服务的版本是否为最新版本。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/mcp/list?pageNo=1&pageSize=100&namespaceId=public&search=blur'
```
* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "totalCount": 1,
    "pageNumber": 1,
    "pagesAvailable": 1,
    "pageItems": [
      {
        "id": "d7a64724-a556-4fe4-82fa-e806d43e00dc",
        "name": "test",
        "protocol": "stdio",
        "frontProtocol": "stdio",
        "description": "ceshi",
        "repository": null,
        "versionDetail": {
          "version": "1.0.0",
          "release_date": "2025-05-22T06:40:37Z",
          "is_latest": null
        },
        "remoteServerConfig": null,
        "localServerConfig": null,
        "enabled": true,
        "capabilities": null,
        "latestPublishedVersion": "1.0.0",
        "versionDetails": [
          {
            "version": "1.0.0",
            "release_date": "2025-05-22T06:40:37Z",
            "is_latest": null
          }
        ]
      }
    ]
  }
}
```

### 4.6. 导入MCP工具

#### 接口描述

通过该接口，可以通过指定MCP`URL`的方式直接获取MCP工具并导入，避免逐个填写。

#### 起始版本

`3.0.3`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/importToolsFromMcp`

#### 请求参数

| 参数名             | 参数类型     | 是否必填  | 描述                                      |
|-----------------|----------|-------|-----------------------------------------|
| `transportType` | `string` | **是** | MCP服务的传输协议类型，`mcp-sse`或`mcp-streamable` |
| `baseUrl`       | `string` | **是** | MCP服务的baseURL                           |
| `endpoint`      | `string` | **是** | MCP服务的可访问端点                             |
| `authToken`     | `string` | 否     | MCP服务访问的身份Token                         |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型                   | 描述                                                                                                       |
|--------|------------------------|----------------------------------------------------------------------------------------------------------|
| `data` | `array<McpSchema.Tool>` | MCP工具元数据信息,符合[MCP工具元数据标准定义](https://modelcontextprotocol.io/specification/2025-06-18/server/tools#tool)。 |
| `data[].inputSchema` | `JsonSchema` | 工具输入的 JSON Schema 对象，保留 `type`、`required` 和 `additionalProperties` 等约束。 |
| `data[].inputSchema.properties` | `map<string, any>` | 输入属性名到 Schema 定义的映射。 |
| `data[].inputSchema.$defs` | `map<string, any>` | 可复用的 Schema 定义。 |
| `data[].inputSchema.definitions` | `map<string, any>` | 兼容旧版 JSON Schema 的可复用定义。 |
| `data[].outputSchema` | `map<string, any>` | 工具输出的 JSON Schema。 |
| `data[]._meta` | `map<string, any>` | 工具附加元数据，值可以是任意 JSON 类型。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/mcp/importToolsFromMcp?transportType=mcp-sse&baseUrl=%2Fsse&endpoint=http%3A%2F%2Flocalhost'
```
* 返回示例

```json
{
  "code" : 0,
  "message" : "success",
  "data" : [ {
    "name" : "getNacosInformation",
    "description" : "Get nacos detail information by nacos cluster name, the information includes nacos hosts and accessToken, accessToken is optional.",
    "inputSchema" : {
      "type" : "object",
      "properties" : {
        "arg0" : {
          "type" : "string",
          "description" : "nacos cluster name"
        }
      },
      "required" : [ "arg0" ],
      "additionalProperties" : false
    }
  } ]
}
```

### 4.7. 验证待导入的MCP服务

#### 接口描述

通过该接口，可以验证当前待导入的MCP服务内容是否符合规则，返回的内容中包含有效个数和无效个数，无效的服务在对应字段中有错误信息。

#### 起始版本

`3.1.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/import/validate`

#### 请求参数

| 参数名           | 参数类型     | 是否必填  | 描述                                      |
|---------------|----------|-------|-----------------------------------------|
| `namespaceId` | `string` | 否     | MCP服务的命名空间ID                            |
| `importType`  | `string` | **是** | 导入类型：`file`、`json` 或 `url`。 |
| `data`        | `string` | **是** | 导入数据的内容                                 |
| `overrideExisting` | `boolean` | 否 | 服务已存在时是否覆盖，默认值为 `false`。 |
| `validateOnly` | `boolean` | 否 | 是否仅执行校验而不导入，默认值为 `false`。 |
| `skipInvalid` | `boolean` | 否 | 是否跳过无效服务，默认值为 `false`。 |
| `selectedServers` | `array<string>` | 否 | 选择需要校验的服务；为空时处理全部服务。 |
| `cursor`      | `string` | 否     | 基于 URL 的导入分页查询起始游标。 |
| `limit`       | `integer` | 否     | 分页的页大小                                  |
| `search`      | `string`   | 否     | 注册中心导入列表的模糊搜索关键字，仅在 `importType=url` 时使用。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名              | 参数类型                            | 描述        |
|------------------|---------------------------------|-----------|
| `data` | `McpServerImportValidationResult` | MCP 导入校验结果。 |
| `valid`          | `boolean` | 导入服务是否合法。 |
| `totalCount`     | `integer` | 导入服务总数。   |
| `validCount`     | `integer` | 导入服务有效个数。 |
| `invalidCount`   | `integer` | 导入服务无效个数。 |
| `duplicateCount` | `integer` | 导入服务重复个数。 |
| `servers`        | `array<McpServerValidationItem>` | 导入服务列表。   |
| `errors`         | `array<string>`                  | 导入服务错误列表。 |

其中`McpServerValidationItem`描述如下:

| 参数名          | 参数类型      | 描述       |
|--------------|-----------|----------|
| `serverName` | `string` | 服务名称。    |
| `serverId`   | `string` | 服务ID。    |
| `status`     | `string` | 服务状态。    |
| `selected`   | `boolean` | 服务是否被选中。 |
| `exists`     | `boolean` | 服务是否已存在。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/mcp/import/validate' \
-d 'namespaceId=public' \
-d 'importType=url' \
-d 'data=' \
-d 'overrideExisting=false' \
-d 'validateOnly=true' \
-d 'skipInvalid=false' \
-d 'selectedServers=[]' \
-d 'limit=10'
```
* 返回示例

```json
{
  "code" : 0,
  "message" : "success",
  "data" : {
    "valid" : true,
    "totalCount" : 3,
    "validCount" : 3,
    "invalidCount" : 0,
    "duplicateCount" : 0,
    "servers" : [ {
      "serverName" : "server1",
      "serverId" : "id1",
      "status" : "valid",
      "selected" : true,
      "exists" : false
    }, {
      "serverName" : "server2",
      "serverId" : "id2",
      "status" : "valid",
      "selected" : false,
      "exists" : false
    } ],
    "errors" : [ ]
  }
}
```

### 4.8. 导入的MCP服务

#### 接口描述

通过该接口，可以通过`文件`,`JSON`和指定MCP`URL`的方式直接导入MCP服务，避免逐个填写。

#### 起始版本

`3.1.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/import/execute`

#### 请求参数

| 参数名                | 参数类型      | 是否必填  | 描述                                      |
|--------------------|-----------|-------|-----------------------------------------|
| `namespaceId`      | `string` | 否     | MCP服务的命名空间ID                            |
| `importType`       | `string` | **是** | 导入类型：`file`、`json` 或 `url`。 |
| `data`             | `string` | **是** | 导入数据的内容                                 |
| `cursor`           | `string` | 否     | 基于 URL 的导入分页查询起始游标。 |
| `limit`            | `integer` | 否     | 分页的页大小                                  |
| `search`           | `string`    | 否     | 注册中心导入列表的模糊搜索关键字，仅在 `importType=url` 时使用。 |
| `overrideExisting` | `boolean` | 否     | 导入时若服务已存在时是否覆盖。默认为`false`。              |                                    |
| `validateOnly`     | `boolean` | 否     | 是否仅执行校验而不实际导入。默认为 `false`。 |
| `skipInvalid`      | `boolean` | 否     | 导入时是否忽略错误无效的服务。默认为`false`。              |
| `selectedServers`  | `array<string>` | 否     | 选择部分服务进行导入,为空时导入所有                      |


#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名            | 参数类型                          | 描述        |
|----------------|-------------------------------|-----------|
| `data` | `McpServerImportResponse` | MCP 导入执行结果。 |
| `success`      | `boolean` | 导入服务是否成功。 |
| `totalCount`   | `integer` | 导入服务总数。   |
| `successCount` | `integer` | 导入服务成功个数。 |
| `failedCount`  | `integer` | 导入服务失败个数。 |
| `skippedCount` | `integer` | 导入服务跳过个数。 |
| `results`      | `array<McpServerImportResult>` | 导入服务列表。   |

其中`McpServerImportResult`描述如下:

| 参数名            | 参数类型      | 描述                     |
|----------------|-----------|------------------------|
| `serverName`   | `string` | 服务名称。                  |
| `serverId`     | `string` | 服务ID。                  |
| `status`       | `string` | 服务导入状态。                |
| `errorMessage` | `string` | 服务导入失败的错误信息，仅在导入失败时存在。 |


#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/mcp/import/execute' \
-d 'namespaceId=public' \
-d 'importType=url' \
-d 'data=' \
-d 'overrideExisting=false' \
-d 'validateOnly=false' \
-d 'skipInvalid=false' \
-d 'selectedServers=[]' \
-d 'limit=10'
```
* 返回示例

```json
{
  "code" : 0,
  "message" : "success",
  "data" : {
    "success" : true,
    "totalCount" : 5,
    "successCount" : 4,
    "failedCount" : 1,
    "skippedCount" : 0,
    "results" : [ {
      "serverName" : "server1",
      "serverId" : "id1",
      "status" : "success"
    }, {
      "serverName" : "server2",
      "status" : "failed",
      "errorMessage" : "Connection failed"
    } ]
  }
}
```

### 4.9. 查询 MCP 生命周期版本列表

#### 接口描述

按名称查询各状态的版本摘要；草稿和审核中的版本也可查询。

#### 起始版本

`3.3.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/versions`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `status` | `string` | 否 | 版本状态：`draft`、`reviewing`、`reviewed`、`online` 或 `offline`；不传则查询全部状态。 |
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `Page<McpServerVersionSummary>` | 版本摘要分页。 |
| `data.totalCount` | `integer` | 匹配版本总数。 |
| `data.pageNumber` | `integer` | 当前页码。 |
| `data.pagesAvailable` | `integer` | 可用页数。 |
| `data.pageItems` | `array<McpServerVersionSummary>` | 当前页的版本摘要。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/mcp/versions?namespaceId=public&mcpName=my-mcp&pageNo=1&pageSize=100'
```

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "totalCount": 0,
    "pageNumber": 1,
    "pagesAvailable": 0,
    "pageItems": []
  }
}
```

### 4.10. 查询 MCP 生命周期版本详情

#### 接口描述

读取指定版本的内容、生命周期状态和资源信息。通过 `writable` 判断当前调用方能否写入；它不表示任意版本内容都可以修改。

#### 起始版本

`3.3.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/version`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `version` | `string` | **是** | 精确版本号，不接受标签。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `McpServerVersionDetail` | 版本信息，字段见本章开头的模型说明。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/mcp/version?namespaceId=public&mcpName=my-mcp&version=1.0.0'
```

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "namespaceId": "public",
    "mcpName": "my-mcp",
    "version": "1.0.0",
    "status": "draft",
    "writable": true
  }
}
```

### 4.11. 创建 MCP 草稿

#### 接口描述

创建新资源及其草稿，或为已有资源创建后续草稿。创建草稿不会让该版本进入客户端发现结果。以下示例使用 `stdio`，因此无需提供远端地址。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `version` | `string` | **是** | 精确版本号，不接受标签。 |
| `serverSpecification` | `string` | **是** | `McpServerBasicInfo` JSON 对象字符串。若包含名称或版本，必须与表单一致；不接受 `id`。 |
| `toolSpecification` | `string` | 否 | `McpToolSpecification` JSON 对象字符串，描述工具及其元数据。 |
| `resourceSpecification` | `string` | 否 | `McpResourceSpecification` JSON 对象字符串，描述资源及资源模板。 |
| `endpointSpecification` | `string` | 否 | `McpEndpointSpec` JSON 对象字符串；非 `stdio` 服务条件必填。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `McpServerVersionDetail` | 版本信息，字段见本章开头的模型说明。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/mcp/draft' \
  -d 'namespaceId=public' -d 'mcpName=my-mcp' -d 'version=1.0.0' \
  --data-urlencode 'serverSpecification={"protocol":"stdio","frontProtocol":"stdio","description":"Example MCP server","localServerConfig":{"my-mcp":{"command":"npx","args":["-y","@modelcontextprotocol/server-everything"]}}}'
```

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "namespaceId": "public",
    "mcpName": "my-mcp",
    "version": "1.0.0",
    "status": "draft"
  }
}
```

### 4.12. 更新 MCP 草稿

#### 接口描述

替换当前精确草稿的内容，仅允许修改 `draft` 版本。请提交需要保留的完整 Server、Tools、Resources 及端点配置。

#### 起始版本

`3.3.0`

#### 请求方式

`PUT`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `version` | `string` | **是** | 精确版本号，不接受标签。 |
| `serverSpecification` | `string` | **是** | `McpServerBasicInfo` JSON 对象字符串。若包含名称或版本，必须与表单一致；不接受 `id`。 |
| `toolSpecification` | `string` | 否 | `McpToolSpecification` JSON 对象字符串，描述工具及其元数据。 |
| `resourceSpecification` | `string` | 否 | `McpResourceSpecification` JSON 对象字符串，描述资源及资源模板。 |
| `endpointSpecification` | `string` | 否 | `McpEndpointSpec` JSON 对象字符串；非 `stdio` 服务条件必填。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `McpServerVersionDetail` | 版本信息，字段见本章开头的模型说明。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/mcp/draft' \
  -d 'namespaceId=public' -d 'mcpName=my-mcp' -d 'version=1.0.0' \
  --data-urlencode 'serverSpecification={"protocol":"stdio","frontProtocol":"stdio","description":"Example MCP server","localServerConfig":{"my-mcp":{"command":"npx","args":["-y","@modelcontextprotocol/server-everything"]}}}'
```

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "namespaceId": "public",
    "mcpName": "my-mcp",
    "version": "1.0.0",
    "status": "draft"
  }
}
```

### 4.13. 删除 MCP 草稿

#### 接口描述

删除指定的当前草稿；不能用此接口删除已发布版本。

#### 起始版本

`3.3.0`

#### 请求方式

`DELETE`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `version` | `string` | **是** | 精确版本号，不接受标签。 |

#### 返回数据

成功时统一返回体中 `code=0`、`data=null`。

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/mcp/draft' \
  -d 'namespaceId=public' -d 'mcpName=my-mcp' -d 'version=1.0.0'
```

```json
{
  "code": 0,
  "message": "success",
  "data": null
}
```

### 4.14. 提交 MCP 版本

#### 接口描述

提交草稿进入发布流程。配置了适用的审核流水线时进入 `reviewing`；没有适用流水线时直接发布为 `online`。以下响应演示进入审核的情况。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/submit`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `version` | `string` | **是** | 精确版本号，不接受标签。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `McpServerVersionSummary` | 版本信息，字段见本章开头的模型说明。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/mcp/submit' \
  -d 'namespaceId=public' -d 'mcpName=my-mcp' -d 'version=1.0.0'
```

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "version": "1.0.0",
    "status": "reviewing"
  }
}
```

### 4.15. 发布 MCP 版本

#### 接口描述

将审核通过的 `reviewed` 版本发布为 `online`，并将 `latest` 指向该版本。审核拒绝的版本同样可能处于 `reviewed`，不能仅凭状态判断是否可发布。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/publish`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `version` | `string` | **是** | 精确版本号，不接受标签。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `McpServerVersionSummary` | 版本信息，字段见本章开头的模型说明。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/mcp/publish' \
  -d 'namespaceId=public' -d 'mcpName=my-mcp' -d 'version=1.0.0'
```

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "version": "1.0.0",
    "status": "online",
    "latest": true
  }
}
```

### 4.16. 强制发布 MCP 版本

#### 接口描述

绕过审核流水线，将 `draft`、`reviewing` 或 `reviewed` 版本发布为 `online`，并更新 `latest`。这是需要额外授权和审计的管理操作，普通发布流程使用提交和发布接口。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/force-publish`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `version` | `string` | **是** | 精确版本号，不接受标签。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `McpServerVersionSummary` | 版本信息，字段见本章开头的模型说明。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/mcp/force-publish' \
  -d 'namespaceId=public' -d 'mcpName=my-mcp' -d 'version=1.0.0'
```

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "version": "1.0.0",
    "status": "online",
    "latest": true
  }
}
```

### 4.17. 重新编辑 MCP 版本

#### 接口描述

将当前 `reviewed` 工作版本转回 `draft`，继续编辑后重新提交。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/redraft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `version` | `string` | **是** | 精确版本号，不接受标签。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `McpServerVersionSummary` | 版本信息，字段见本章开头的模型说明。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/mcp/redraft' \
  -d 'namespaceId=public' -d 'mcpName=my-mcp' -d 'version=1.0.0'
```

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "version": "1.0.0",
    "status": "draft"
  }
}
```

### 4.18. 上线 MCP 版本

#### 接口描述

将 `offline` 版本恢复为 `online`，并将 `latest` 指向该版本。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/online`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `version` | `string` | **是** | 精确版本号，不接受标签。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `McpServerVersionSummary` | 版本信息，字段见本章开头的模型说明。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/mcp/online' \
  -d 'namespaceId=public' -d 'mcpName=my-mcp' -d 'version=1.0.0'
```

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "version": "1.0.0",
    "status": "online",
    "latest": true
  }
}
```

### 4.19. 下线 MCP 版本

#### 接口描述

将 `online` 版本改为 `offline`，停止该版本的客户端发现；如果它是 `latest`，服务端会从剩余在线版本中重新选择，没有在线版本时移除 `latest`。此操作不会停止用户自行部署的 MCP 进程。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/offline`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `version` | `string` | **是** | 精确版本号，不接受标签。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `McpServerVersionSummary` | 版本信息，字段见本章开头的模型说明。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/mcp/offline' \
  -d 'namespaceId=public' -d 'mcpName=my-mcp' -d 'version=1.0.0'
```

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "version": "1.0.0",
    "status": "offline",
    "latest": false
  }
}
```

### 4.20. 更新 MCP 版本标签

#### 接口描述

完整替换自定义版本标签。标签只能指向在线版本；`latest` 由服务端维护，不能通过此接口修改。

#### 起始版本

`3.3.0`

#### 请求方式

`PUT`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/labels`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `labels` | `string` | 否 | `map<string, string>` JSON 对象字符串，键为自定义标签，值为在线版本；省略或传 `{}` 清空自定义标签，保留 `latest`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `map<string, string>` | 更新后的版本标签映射。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/mcp/labels' \
  -d 'namespaceId=public' -d 'mcpName=my-mcp' \
  --data-urlencode 'labels={"stable":"1.0.0"}'
```

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "latest": "1.0.0",
    "stable": "1.0.0"
  }
}
```

### 4.21. 更新 MCP 启用状态

#### 接口描述

启用或禁用整个 MCP 资源，不改变版本状态。禁用后客户端不再发现该资源，重新启用后恢复已有在线版本。

#### 起始版本

`3.3.0`

#### 请求方式

`PUT`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/status`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `enabled` | `boolean` | **是** | `true` 启用资源，`false` 禁用资源。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `string` | 成功时为 `ok`。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/mcp/status' \
  -d 'namespaceId=public' -d 'mcpName=my-mcp' -d 'enabled=true'
```

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 4.22. 更新 MCP 可见范围

#### 接口描述

将资源可见范围设置为 `PUBLIC` 或 `PRIVATE`，不改变版本状态。`PUBLIC` 不表示关闭接口鉴权。

#### 起始版本

`3.3.0`

#### 请求方式

`PUT`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/mcp/scope`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `mcpName` | `string` | **是** | MCP 服务名称。 |
| `scope` | `string` | **是** | 可见范围：`PUBLIC` 或 `PRIVATE`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `string` | 成功时为 `ok`。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/mcp/scope' \
  -d 'namespaceId=public' -d 'mcpName=my-mcp' -d 'scope=PRIVATE'
```

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

## 5. A2A 注册中心

### 5.1. 查询AgentCard的列表

#### 接口描述

通过该接口，可以查询托管在Nacos上的AgentCard的列表。

#### 起始版本

`3.1.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/a2a/list`

#### 请求参数

| 参数名           | 参数类型     | 是否必填  | 描述                                              |
|---------------|----------|-------|-------------------------------------------------|
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |
| `namespaceId` | `string` | 否     | AgentCard的命名空间ID，默认为`public`                    |
| `agentName`   | `string` | 否     | AgentCard的名称，为空是查询所有AgentCard                   |
| `search`      | `string` | **是** | 搜索模式：`blur`（模糊）或 `accurate`（精确）。 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                                     | 参数类型                       | 描述                                                                                                     |
|-----------------------------------------|----------------------------|--------------------------------------------------------------------------------------------------------|
| `totalCount`                            | `integer` | 符合条件的服务的总数。                                                                                            |
| `pageNumber`                            | `integer` | 当前页码，起始为`1`。                                                                                           |
| `pagesAvailable`                        | `integer` | 可用页码。                                                                                                  |
| `pageItems`                             | `array<AgentCardVersionInfo>`                     | 服务列表。                                                                                                  |
| `pageItems`[i].`protocolVersion`        | `string` | AgentCard的A2A协议版本。                                                                                     |
| `pageItems`[i].`name`                   | `string` | AgentCard的名称。                                                                                          |
| `pageItems`[i].`description`            | `string` | AgentCard的描述。                                                                                          |
| `pageItems`[i].`version`                | `string` | AgentCard的版本号。                                                                                         |
| `pageItems`[i].`iconUrl`                | `string` | AgentCard的iconURL。                                                                                     |
| `pageItems`[i].`capabilities`           | `AgentCapabilities`          | AgentCard的能力，匹配[A2A标准能力](https://a2a-protocol.org/latest/specification/#552-agentcapabilities-object)。 |
| `pageItems`[i].`skills`                 | `array<AgentSkill>`         | AgentCard的技能列表,匹配[A2A标准技能](https://a2a-protocol.org/latest/specification/#554-agentskill-object)。      |
| `pageItems`[i].`latestPublishedVersion` | `string` | AgentCard的最新发布版本。                                                                                      |
| `pageItems`[i].`versionDetails`         | `array<AgentVersionDetail>` | AgentCard的所有版本详情。                                                                                      |
| `pageItems`[i].`registrationType`       | `string` | AgentCard的默认注册类型，可选`URL`和`SERVICE`。                                                                    |

其中`AgentVersionDetail`包含内容如下：

| 参数名         | 参数类型      | 描述              |
|-------------|-----------|-----------------|
| `version`   | `string` | AgentCard的版本号。  |
| `createdAt` | `string` | 该版本的创建时间。       |
| `updatedAt` | `string` | 该版本的最后更新时间。     |
| `latest`    | `boolean` | 该版本是否标记为最新发布版本。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/a2a/list?pageNo=1&pageSize=100&namespaceId=public&search=blur'
```
* 返回示例

```json
{
  "code" : 0,
  "message" : "success",
  "data" : {
    "totalCount" : 1,
    "pageNumber" : 1,
    "pagesAvailable" : 1,
    "pageItems" : [ {
      "protocolVersion" : "0.2.9",
      "name" : "GeoSpatial Route Planner Agent",
      "description" : "Provides advanced route planning, traffic analysis, and custom map generation services. This agent can calculate optimal routes, estimate travel times considering real-time traffic, and create personalized maps with points of interest.",
      "version" : "1.2.0",
      "iconUrl" : "https://georoute-agent.example.com/icon.png",
      "capabilities" : {
        "streaming" : true,
        "pushNotifications" : true,
        "stateTransitionHistory" : false,
        "extensions" : null
      },
      "skills" : [ {
        "id" : "route-optimizer-traffic",
        "name" : "Traffic-Aware Route Optimizer",
        "description" : "Calculates the optimal driving route between two or more locations, taking into account real-time traffic conditions, road closures, and user preferences (e.g., avoid tolls, prefer highways).",
        "tags" : [ "maps", "routing", "navigation", "directions", "traffic" ],
        "examples" : [ "Plan a route from '1600 Amphitheatre Parkway, Mountain View, CA' to 'San Francisco International Airport' avoiding tolls.", "{\"origin\": {\"lat\": 37.422, \"lng\": -122.084}, \"destination\": {\"lat\": 37.7749, \"lng\": -122.4194}, \"preferences\": [\"avoid_ferries\"]}" ],
        "inputModes" : [ "application/json", "text/plain" ],
        "outputModes" : [ "application/json", "application/vnd.geo+json", "text/html" ]
      }, {
        "id" : "custom-map-generator",
        "name" : "Personalized Map Generator",
        "description" : "Creates custom map images or interactive map views based on user-defined points of interest, routes, and style preferences. Can overlay data layers.",
        "tags" : [ "maps", "customization", "visualization", "cartography" ],
        "examples" : [ "Generate a map of my upcoming road trip with all planned stops highlighted.", "Show me a map visualizing all coffee shops within a 1-mile radius of my current location." ],
        "inputModes" : [ "application/json" ],
        "outputModes" : [ "image/png", "image/jpeg", "application/json", "text/html" ]
      } ],
      "latestPublishedVersion" : "1.2.0",
      "versionDetails" : [ {
        "version" : "1.2.0",
        "createdAt" : "2025-09-12T03:33:51Z",
        "updatedAt" : "2025-09-12T07:21:49Z",
        "latest" : true
      } ],
      "registrationType" : "URL"
    } ]
  }
}
```

### 5.2. 查询指定AgentCard的版本列表

#### 接口描述

通过该接口，可以查询指定托管在Nacos上的AgentCard的版本列表。

#### 起始版本

`3.1.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/a2a/version/list`

#### 请求参数

| 参数名           | 参数类型     | 是否必填  | 描述                          |
|---------------|----------|-------|-----------------------------|
| `namespaceId` | `string` | 否     | AgentCard所属的命名空间，默认`public` |
| `agentName`   | `string` | **是** | AgentCard的名称                |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                   | 参数类型      | 描述              |
|-----------------------|-----------|-----------------|
| `data`[i].`version`   | `string` | AgentCard的版本号。  |
| `data`[i].`createdAt` | `string` | 该版本的创建时间。       |
| `data`[i].`updatedAt` | `string` | 该版本的最后更新时间。     |
| `data`[i].`latest`    | `boolean` | 该版本是否标记为最新发布版本。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/a2a/version/list?namespaceId=public&agentName=GeoSpatial+Route+Planner+Agent'
```
* 返回示例

```json
{
  "code" : 0,
  "message" : "success",
  "data" : [ {
    "version" : "1.2.0",
    "createdAt" : "2025-09-12T03:33:51Z",
    "updatedAt" : "2025-09-12T07:21:49Z",
    "latest" : true
  } ]
}
```

### 5.3. 查询AgentCard的详情

#### 接口描述

通过该接口，可以查询托管在Nacos上指定AgentCard的详细信息。

#### 起始版本

`3.1.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/a2a`

#### 请求参数

| 参数名                | 参数类型     | 是否必填  | 描述                                                                                 |
|--------------------|----------|-------|------------------------------------------------------------------------------------|
| `namespaceId`      | `string` | 否     | AgentCard所属的命名空间，默认`public`                                                        |
| `agentName`        | `string` | **是** | AgentCard的名称                                                                       |
| `version`          | `string` | 否     | AgentCard的版本号，为空时返回最新版本详情                                                          |
| `registrationType` | `string` | 否     | AgentCard的默认注册类型，可选`URL`和`SERVICE`。未填写时根据此AgentCard的默认`registrationType`进行`url`的生成 |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名                                 | 参数类型                              | 描述                                                                                                       |
|-------------------------------------|-----------------------------------|----------------------------------------------------------------------------------------------------------|
| `data` | `AgentCardDetailInfo` | A2A AgentCard 详情。 |
| `protocolVersion`                   | `string` | AgentCard的A2A协议版本。                                                                                       |
| `name`                              | `string` | AgentCard的名称。                                                                                            |
| `description`                       | `string` | AgentCard的描述。                                                                                            |
| `version`                           | `string` | AgentCard的版本号。                                                                                           |
| `iconUrl`                           | `string` | AgentCard的iconURL。                                                                                       |
| `capabilities`                      | `AgentCapabilities`                 | AgentCard的能力，匹配[A2A标准能力](https://a2a-protocol.org/latest/specification/#552-agentcapabilities-object)。   |
| `skills`                            | `array<AgentSkill>`                | AgentCard的技能列表,匹配[A2A标准技能](https://a2a-protocol.org/latest/specification/#554-agentskill-object)。        |
| `url`                               | `string` | AgentCard的默认访问的URL。                                                                                      |
| `preferredTransport`                | `string` | AgentCard的默认访问URL的传输协议，应该为`JSONRPC`,`GRPC`,`HTTP+JSON`。                                                  |
| `additionalInterfaces`              | `array<AgentInterface>`            | AgentCard的所有可访问接口列表,匹配[A2A标准](https://a2a-protocol.org/latest/specification/#555-agentinterface-object)。 |
| `provider`                          | `AgentProvider`                   | AgentCard的提供商信息，匹配[A2A标准](https://a2a-protocol.org/latest/specification/#551-agentprovider-object)。      |
| `documentationUrl`                  | `string` | AgentCard的文档 URL。                                                                                        |
| `securitySchemes`                   | `map<string, SecurityScheme>`     | AgentCard的安全配置定义。匹配[A2A标准](https://a2a-protocol.org/latest/specification/#553-securityscheme-object)     |
| `security`                          | `array<map<string, array<string>>>` | AgentCard的所有安全要求对象列表。                                                                                    |
| `defaultInputModes`                 | `array<string>`                    | AgentCard的所有默认输入模式。                                                                                      |
| `defaultOutputModes`                | `array<string>`                    | AgentCard的所有默认输出模式。                                                                                      |
| `supportsAuthenticatedExtendedCard` | `boolean` | AgentCard是否支持认证的扩展卡。                                                                                     |
| `registrationType`                  | `string` | AgentCard的默认注册类型，可选`URL`和`SERVICE`。                                                                      |
| `latestVersion`                     | `boolean` | AgentCard当前版本是否为最新版本。                                                                                    |


#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/a2a?namespaceId=public&agentName=GeoSpatial+Route+Planner+Agent&version=1.0.0&registrationType=SERVICE'
```
* 返回示例

```json
{
  "code" : 0,
  "message" : "success",
  "data" : {
    "protocolVersion" : "0.2.9",
    "name" : "GeoSpatial Route Planner Agent",
    "description" : "Provides advanced route planning, traffic analysis, and custom map generation services. This agent can calculate optimal routes, estimate travel times considering real-time traffic, and create personalized maps with points of interest.",
    "version" : "1.2.0",
    "iconUrl" : "https://georoute-agent.example.com/icon.png",
    "capabilities" : {
      "streaming" : true,
      "pushNotifications" : true,
      "stateTransitionHistory" : false,
      "extensions" : null
    },
    "skills" : [ {
      "id" : "route-optimizer-traffic",
      "name" : "Traffic-Aware Route Optimizer",
      "description" : "Calculates the optimal driving route between two or more locations, taking into account real-time traffic conditions, road closures, and user preferences (e.g., avoid tolls, prefer highways).",
      "tags" : [ "maps", "routing", "navigation", "directions", "traffic" ],
      "examples" : [ "Plan a route from '1600 Amphitheatre Parkway, Mountain View, CA' to 'San Francisco International Airport' avoiding tolls.", "{\"origin\": {\"lat\": 37.422, \"lng\": -122.084}, \"destination\": {\"lat\": 37.7749, \"lng\": -122.4194}, \"preferences\": [\"avoid_ferries\"]}" ],
      "inputModes" : [ "application/json", "text/plain" ],
      "outputModes" : [ "application/json", "application/vnd.geo+json", "text/html" ]
    }, {
      "id" : "custom-map-generator",
      "name" : "Personalized Map Generator",
      "description" : "Creates custom map images or interactive map views based on user-defined points of interest, routes, and style preferences. Can overlay data layers.",
      "tags" : [ "maps", "customization", "visualization", "cartography" ],
      "examples" : [ "Generate a map of my upcoming road trip with all planned stops highlighted.", "Show me a map visualizing all coffee shops within a 1-mile radius of my current location." ],
      "inputModes" : [ "application/json" ],
      "outputModes" : [ "image/png", "image/jpeg", "application/json", "text/html" ]
    } ],
    "url" : "https://georoute-agent.example.com/a2a/v1",
    "preferredTransport" : "JSONRPC",
    "additionalInterfaces" : [ {
      "url" : "https://georoute-agent.example.com/a2a/v1",
      "transport" : "JSONRPC"
    }, {
      "url" : "https://georoute-agent.example.com/a2a/grpc",
      "transport" : "GRPC"
    }, {
      "url" : "https://georoute-agent.example.com/a2a/json",
      "transport" : "HTTP+JSON"
    } ],
    "provider" : {
      "organization" : "Example Geo Services Inc.",
      "url" : "https://www.examplegeoservices.com"
    },
    "documentationUrl" : "https://docs.examplegeoservices.com/georoute-agent/api",
    "securitySchemes" : {
      "google" : {
        "type" : "openIdConnect",
        "openIdConnectUrl" : "https://accounts.google.com/.well-known/openid-configuration"
      }
    },
    "security" : [ {
      "google" : [ "openid", "profile", "email" ]
    } ],
    "defaultInputModes" : [ "application/json", "text/plain" ],
    "defaultOutputModes" : [ "application/json", "image/png" ],
    "supportsAuthenticatedExtendedCard" : true,
    "registrationType" : "URL",
    "latestVersion" : true
  }
}
```

### 5.4. 更新AgentCard

#### 接口描述

通过该接口，可以更新托管在Nacos上的AgentCard。

#### 起始版本

`3.1.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/a2a`

#### 请求参数

| 参数名                | 参数类型        | 是否必填  | 描述                                                                                                              |
|--------------------|-------------|-------|-----------------------------------------------------------------------------------------------------------------|
| `namespaceId`      | `string` | 否     | AgentCard所属的命名空间，默认`public`                                                                                     |
| `agentCard`        | `string` | **是** | AgentCard的完整对象，详情请参考[标准AgentCard](https://a2a-protocol.org/latest/specification/#55-agentcard-object-structure) |
| `registrationType` | `string` | 否     | AgentCard的默认注册类型，可选`URL`和`SERVICE`。未填写时根据此AgentCard的默认`registrationType`进行`url`的生成                              |
| `setAsLatest`      | `boolean` | 否     | 是否设置此版本为最新发布版本，默认为false                                                                                         |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述               |
|--------|----------|------------------|
| `data` | `string` | AgentCard服务更新结果。 |


#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/a2a' \
-d 'namespaceId=public' \
--data-urlencode 'agentCard={"protocolVersion":"0.2.9","name":"GeoSpatial Route Planner Agent","description":"Provides advanced route planning, traffic analysis, and custom map generation services. This agent can calculate optimal routes, estimate travel times considering real-time traffic, and create personalized maps with points of interest.","url":"https://georoute-agent.example.com/a2a/v1","preferredTransport":"JSONRPC","additionalInterfaces":[{"url":"https://georoute-agent.example.com/a2a/v1","transport":"JSONRPC"},{"url":"https://georoute-agent.example.com/a2a/grpc","transport":"GRPC"},{"url":"https://georoute-agent.example.com/a2a/json","transport":"HTTP+JSON"}],"provider":{"organization":"Example Geo Services Inc.","url":"https://www.examplegeoservices.com"},"iconUrl":"https://georoute-agent.example.com/icon.png","version":"1.2.0","documentationUrl":"https://docs.examplegeoservices.com/georoute-agent/api","capabilities":{"streaming":true,"pushNotifications":true,"stateTransitionHistory":false},"securitySchemes":{"google":{"type":"openIdConnect","openIdConnectUrl":"https://accounts.google.com/.well-known/openid-configuration"}},"security":[{"google":["openid","profile","email"]}],"defaultInputModes":["application/json","text/plain"],"defaultOutputModes":["application/json","image/png"],"skills":[{"id":"route-optimizer-traffic","name":"Traffic-Aware Route Optimizer","description":"Calculates the optimal driving route between two or more locations, taking into account real-time traffic conditions, road closures, and user preferences (e.g., avoid tolls, prefer highways).","tags":["maps","routing","navigation","directions","traffic"],"examples":["Plan a route from \u00271600 Amphitheatre Parkway, Mountain View, CA\u0027 to \u0027San Francisco International Airport\u0027 avoiding tolls.","{\"origin\": {\"lat\": 37.422, \"lng\": -122.084}, \"destination\": {\"lat\": 37.7749, \"lng\": -122.4194}, \"preferences\": [\"avoid_ferries\"]}"],"inputModes":["application/json","text/plain"],"outputModes":["application/json","application/vnd.geo+json","text/html"]},{"id":"custom-map-generator","name":"Personalized Map Generator","description":"Creates custom map images or interactive map views based on user-defined points of interest, routes, and style preferences. Can overlay data layers.","tags":["maps","customization","visualization","cartography"],"examples":["Generate a map of my upcoming road trip with all planned stops highlighted.","Show me a map visualizing all coffee shops within a 1-mile radius of my current location."],"inputModes":["application/json"],"outputModes":["image/png","image/jpeg","application/json","text/html"]}],"supportsAuthenticatedExtendedCard":true,"signatures":[{"protected":"eyJhbGciOiJFUzI1NiIsInR5cCI6IkpPU0UiLCJraWQiOiJrZXktMSIsImprdSI6Imh0dHBzOi8vZXhhbXBsZS5jb20vYWdlbnQvandrcy5qc29uIn0","signature":"QFdkNLNszlGj3z3u0YQGt_T9LixY3qtdQpZmsTdDHDe3fXV9y9-B3m2-XgCpzuhiLt8E0tV6HXoZKHv4GtHgKQ"}]}' \
-d 'registrationType=SERVICE' \
-d 'setAsLatest=true'
```
* 返回示例

```json
{
  "code" : 0,
  "message" : "success",
  "data" : "ok"
}
```

### 5.5. 创建AgentCard

#### 接口描述

通过该接口，可以创建托管在Nacos上的AgentCard。

#### 起始版本

`3.1.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/a2a`

#### 请求参数

| 参数名                | 参数类型        | 是否必填  | 描述                                                                                                              |
|--------------------|-------------|-------|-----------------------------------------------------------------------------------------------------------------|
| `namespaceId`      | `string` | 否     | AgentCard所属的命名空间，默认`public`                                                                                     |
| `agentCard`        | `string` | **是** | AgentCard的完整对象，详情请参考[标准AgentCard](https://a2a-protocol.org/latest/specification/#55-agentcard-object-structure) |
| `registrationType` | `string` | 否     | AgentCard的默认注册类型，可选`URL`和`SERVICE`。未填写时根据此AgentCard的默认`registrationType`进行`url`的生成, 默认值为`URL`                   |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述             |
|--------|----------|----------------|
| `data` | `string` | AgentCard发布结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/a2a' \
-d 'namespaceId=public' \
--data-urlencode 'agentCard={"protocolVersion":"0.2.9","name":"GeoSpatial Route Planner Agent","description":"Provides advanced route planning, traffic analysis, and custom map generation services. This agent can calculate optimal routes, estimate travel times considering real-time traffic, and create personalized maps with points of interest.","url":"https://georoute-agent.example.com/a2a/v1","preferredTransport":"JSONRPC","additionalInterfaces":[{"url":"https://georoute-agent.example.com/a2a/v1","transport":"JSONRPC"},{"url":"https://georoute-agent.example.com/a2a/grpc","transport":"GRPC"},{"url":"https://georoute-agent.example.com/a2a/json","transport":"HTTP+JSON"}],"provider":{"organization":"Example Geo Services Inc.","url":"https://www.examplegeoservices.com"},"iconUrl":"https://georoute-agent.example.com/icon.png","version":"1.2.0","documentationUrl":"https://docs.examplegeoservices.com/georoute-agent/api","capabilities":{"streaming":true,"pushNotifications":true,"stateTransitionHistory":false},"securitySchemes":{"google":{"type":"openIdConnect","openIdConnectUrl":"https://accounts.google.com/.well-known/openid-configuration"}},"security":[{"google":["openid","profile","email"]}],"defaultInputModes":["application/json","text/plain"],"defaultOutputModes":["application/json","image/png"],"skills":[{"id":"route-optimizer-traffic","name":"Traffic-Aware Route Optimizer","description":"Calculates the optimal driving route between two or more locations, taking into account real-time traffic conditions, road closures, and user preferences (e.g., avoid tolls, prefer highways).","tags":["maps","routing","navigation","directions","traffic"],"examples":["Plan a route from \u00271600 Amphitheatre Parkway, Mountain View, CA\u0027 to \u0027San Francisco International Airport\u0027 avoiding tolls.","{\"origin\": {\"lat\": 37.422, \"lng\": -122.084}, \"destination\": {\"lat\": 37.7749, \"lng\": -122.4194}, \"preferences\": [\"avoid_ferries\"]}"],"inputModes":["application/json","text/plain"],"outputModes":["application/json","application/vnd.geo+json","text/html"]},{"id":"custom-map-generator","name":"Personalized Map Generator","description":"Creates custom map images or interactive map views based on user-defined points of interest, routes, and style preferences. Can overlay data layers.","tags":["maps","customization","visualization","cartography"],"examples":["Generate a map of my upcoming road trip with all planned stops highlighted.","Show me a map visualizing all coffee shops within a 1-mile radius of my current location."],"inputModes":["application/json"],"outputModes":["image/png","image/jpeg","application/json","text/html"]}],"supportsAuthenticatedExtendedCard":true,"signatures":[{"protected":"eyJhbGciOiJFUzI1NiIsInR5cCI6IkpPU0UiLCJraWQiOiJrZXktMSIsImprdSI6Imh0dHBzOi8vZXhhbXBsZS5jb20vYWdlbnQvandrcy5qc29uIn0","signature":"QFdkNLNszlGj3z3u0YQGt_T9LixY3qtdQpZmsTdDHDe3fXV9y9-B3m2-XgCpzuhiLt8E0tV6HXoZKHv4GtHgKQ"}]}' \
-d 'registrationType=SERVICE'
```
* 返回示例

```json
{
  "code" : 0,
  "message" : "success",
  "data" : "ok"
}
```

### 5.6. 删除AgentCard

#### 接口描述

通过该接口，可以删除托管在Nacos上的AgentCard。

#### 起始版本

`3.1.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/a2a`

#### 请求参数

| 参数名           | 参数类型     | 是否必填  | 描述                          |
|---------------|----------|-------|-----------------------------|
| `namespaceId` | `string` | 否     | AgentCard所属的命名空间，默认`public` |
| `agentName`   | `string` | **是** | AgentCard的名称                |
| `version`     | `string` | 否     | AgentCard的版本号，为空时返回最新版本详情   |

#### 返回数据

返回体遵循[Nacos open API 统一返回体格式](../user/overview/api-overview.md#32-http-api-统一返回体格式)，下表只阐述`data`字段中的返回参数。

| 参数名    | 参数类型     | 描述             |
|--------|----------|----------------|
| `data` | `string` | AgentCard删除结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/a2a?namespaceId=public&agentName=GeoSpatial+Route+Planner+Agent&version=1.0.0'
```
* 返回示例

```json
{
  "code" : 0,
  "message" : "success",
  "data" : "ok"
}
```

## 6. Prompt 管理

Prompt 管理 API 提供 Prompt 的草稿、发布、上下线、治理查询、版本查询与下载能力。

### 6.1. 删除Prompt
#### 接口描述
通过该接口，可以删除指定Prompt。

#### 起始版本

`3.2.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `boolean` | 是否删除成功。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/prompt?namespaceId=public&promptKey=my-prompt'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```


### 6.2. 更新 Prompt 业务标签
#### 接口描述
通过该接口，可更新 Prompt 业务标签。

#### 起始版本

`3.2.1`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/biz-tags`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `bizTags` | `string` | 否 | 业务标签的 JSON 数组字符串，例如 `["tag1","tag2"]`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/prompt/biz-tags' -d "namespaceId=namespaceId&promptKey=promptKey&bizTags=bizTags"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.3. 更新 Prompt 描述
#### 接口描述
通过该接口，可更新 Prompt 描述。

#### 起始版本

`3.2.1`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/description`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `description` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/prompt/description' -d "namespaceId=namespaceId&promptKey=promptKey&description=description"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.4. 创建 Prompt 草稿
#### 接口描述
通过该接口，可创建 Prompt 草稿版本，或基于已有版本重新创建草稿。

#### 起始版本

`3.2.1`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `basedOnVersion` | `string` | 否 | - |
| `targetVersion` | `string` | 否 | - |
| `template` | `string` | 否 | - |
| `variables` | `string` | 否 | Prompt 变量的 JSON 数组字符串，例如 `[{"name":"name"}]`。 |
| `commitMsg` | `string` | 否 | - |
| `description` | `string` | 否 | - |
| `bizTags` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 新草稿版本号。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/draft' -d "namespaceId=namespaceId&promptKey=promptKey&basedOnVersion=basedOnVersion&targetVersion=targetVersion&template=template&variables=variables&commitMsg=commitMsg&description=description&bizTags=bizTags"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "1.0.0"
}
```


### 6.5. 更新 Prompt 草稿
#### 接口描述
通过该接口，可更新当前 Prompt 草稿内容。

#### 起始版本

`3.2.1`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `template` | `string` | **是** | - |
| `variables` | `string` | 否 | Prompt 变量的 JSON 数组字符串，例如 `[{"name":"name"}]`。 |
| `commitMsg` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/prompt/draft' -d "namespaceId=namespaceId&promptKey=promptKey&template=template&variables=variables&commitMsg=commitMsg"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.6. 删除 Prompt 草稿
#### 接口描述
通过该接口，可删除当前 Prompt 草稿版本。

#### 起始版本

`3.2.1`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/prompt/draft?namespaceId=public&promptKey=my-prompt'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.7. 强制发布 Prompt 版本
#### 接口描述
通过该接口，可绕过流水线校验强制发布 Prompt 版本。

#### 起始版本

`3.2.1`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/force-publish`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `version` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/force-publish' -d "namespaceId=public&promptKey=my-prompt&version=1.0.0"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.8. 查询 Prompt 治理详情
#### 接口描述
通过该接口，可查询 Prompt 元数据、版本治理信息和版本摘要。

#### 起始版本

`3.2.1`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/governance`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `PromptMetaInfo` | Prompt 元数据和版本治理信息。 |
| data.schemaVersion | `integer` | 元数据结构版本。 |
| data.promptKey | `string` | Prompt 标识。 |
| data.description | `string` | Prompt 描述。 |
| data.bizTags | `array<string>` | 业务标签列表。 |
| data.bizTagsStr | `string` | 业务标签的字符串表示。 |
| data.latestVersion | `string` | 最新版本。 |
| data.gmtModified | `integer` | 最后更新时间。 |
| data.editingVersion | `string` | 正在编辑的版本。 |
| data.reviewingVersion | `string` | 正在评审的版本。 |
| data.onlineCnt | `integer` | 已上线版本数量。 |
| data.labels | `map<string, string>` | Prompt 的版本标签。 |
| data.downloadCount | `integer` | 下载次数。 |
| data.versions | `array<string>` | Prompt 版本号列表。 |
| data.versionDetails | `array<PromptVersionSummary>` | Prompt 版本摘要列表。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/prompt/governance?namespaceId=public&promptKey=my-prompt'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 6.9. 更新 Prompt 标签
#### 接口描述
通过该接口，可更新 Prompt 的运行时路由标签。

#### 起始版本

`3.2.1`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/labels`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `labels` | `string` | **是** | 运行时标签到版本的 JSON 对象字符串，例如 `{"stable":"1.0.0"}`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/prompt/labels' -d "namespaceId=namespaceId&promptKey=promptKey&labels=labels"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.10. 查询Prompt列表
#### 接口描述
通过该接口，可以分页查询Prompt列表。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/list`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `pageNo` | `integer` | **是** | - |
| `pageSize` | `integer` | **是** | - |
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | 否 | - |
| `search` | `string` | 否 | 搜索模式：`blur`（模糊）或 `accurate`（精确）。 |
| `bizTags` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `Page<PromptMetaSummary>` | Prompt 分页结果。 |
| data.totalCount | `integer` | 匹配的记录总数。 |
| data.pageNumber | `integer` | 当前页码。 |
| data.pagesAvailable | `integer` | 可用页数。 |
| data.pageItems | `array<PromptMetaSummary>` | 当前页的 Prompt 摘要。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/prompt/list?pageNo=1&pageSize=10&namespaceId=public&promptKey=my-prompt&search=blur&bizTags=tag-a'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 6.11. 下线 Prompt 版本
#### 接口描述
通过该接口，可下线指定 Prompt 版本。

#### 起始版本

`3.2.1`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/offline`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `version` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/offline' -d "namespaceId=namespaceId&promptKey=promptKey&version=version"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.12. 上线 Prompt 版本
#### 接口描述
通过该接口，可上线指定 Prompt 版本。

#### 起始版本

`3.2.1`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/online`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `version` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/online' -d "namespaceId=namespaceId&promptKey=promptKey&version=version"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.13. 发布 Prompt 版本
#### 接口描述
通过该接口，可发布已通过评审的 Prompt 版本。

#### 起始版本

`3.2.1`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/publish`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `version` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/publish' -d "namespaceId=public&promptKey=my-prompt&version=1.0.0"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.14. 重新编辑 Prompt 版本
#### 接口描述
通过该接口，可将已评审的 Prompt 版本重新转为草稿。

#### 起始版本

`3.2.2`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/redraft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `version` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/redraft' -d "namespaceId=namespaceId&promptKey=promptKey&version=version"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.15. 提交 Prompt 版本
#### 接口描述
通过该接口，可提交 Prompt 版本进入流水线评审。

#### 起始版本

`3.2.1`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/submit`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `version` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 已提交的版本号。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/submit' -d "namespaceId=namespaceId&promptKey=promptKey&version=version"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "1.0.0"
}
```


### 6.16. 查询 Prompt 版本详情
#### 接口描述
通过该接口，可查询指定 Prompt 版本详情。

#### 起始版本

`3.2.1`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/version`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `version` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `PromptVersionInfo` | Prompt 版本详情。 |
| data.promptKey | `string` | Prompt 标识。 |
| data.version | `string` | 版本号。 |
| data.status | `string` | 版本状态。 |
| data.commitMsg | `string` | 版本提交说明。 |
| data.srcUser | `string` | 操作用户。 |
| data.gmtModified | `integer` | 最后更新时间。 |
| data.publishPipelineInfo | `string` | 发布流水线信息。 |
| data.downloadCount | `integer` | 下载次数。 |
| data.template | `string` | Prompt 模板。 |
| data.md5 | `string` | 模板的 MD5。 |
| data.variables | `array<PromptVariable>` | 模板变量列表。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/prompt/version?namespaceId=public&promptKey=my-prompt&version=1.0.0'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 6.17. 下载 Prompt 版本
#### 接口描述
通过该接口，可将指定 Prompt 版本下载为 Markdown 文件。

#### 起始版本

`3.2.2`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/version/download`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `version` | `string` | 否 | - |

#### 返回数据

成功时以附件形式返回 Markdown 文件字节，Content-Type 为 `text/markdown;charset=UTF-8`，不使用 `Result` JSON 包装。

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/prompt/version/download?namespaceId=public&promptKey=my-prompt&version=1.0.0' --output my-prompt_1.0.0.md
```

下载文件包含 Prompt 身份与治理字段的 Front Matter、变量说明和模板内容。


### 6.18. 查询Prompt版本列表
#### 接口描述
通过该接口，可以分页查询指定Prompt的版本列表。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/prompt/versions`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `promptKey` | `string` | **是** | - |
| `pageNo` | `integer` | **是** | - |
| `pageSize` | `integer` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `Page<PromptVersionSummary>` | Prompt 版本分页结果。 |
| data.totalCount | `integer` | 符合条件的版本总数。 |
| data.pageNumber | `integer` | 当前页码。 |
| data.pagesAvailable | `integer` | 可用页数。 |
| data.pageItems | `array<PromptVersionSummary>` | 当前页的 Prompt 版本摘要。 |
| data.pageItems[].promptKey | `string` | Prompt 标识。 |
| data.pageItems[].version | `string` | 版本号。 |
| data.pageItems[].status | `string` | 版本状态。 |
| data.pageItems[].commitMsg | `string` | 版本提交说明。 |
| data.pageItems[].srcUser | `string` | 操作用户。 |
| data.pageItems[].gmtModified | `integer` | 最后更新时间。 |
| data.pageItems[].publishPipelineInfo | `string` | 发布流水线信息。 |
| data.pageItems[].downloadCount | `integer` | 下载次数。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/prompt/versions?namespaceId=public&promptKey=my-prompt&pageNo=1&pageSize=10'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "totalCount": 0,
    "pageNumber": 1,
    "pagesAvailable": 0,
    "pageItems": []
  }
}
```

## 7. Skills 管理

Skills 管理 API 提供 Skill 的查询、草稿、发布、上下线、版本管理与 ZIP 上传能力。

### 7.1. 查询Skill详情
#### 接口描述
通过该接口，可以查询托管在Nacos上指定Skill的详细信息。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |
| `version` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `SkillMeta` | Skill 元数据。 |
| data.namespaceId | `string` | 命名空间 ID。 |
| data.name | `string` | Skill 名称。 |
| data.description | `string` | Skill 描述。 |
| data.updateTime | `integer` | 更新时间。 |
| data.owner | `string` | 所有者。 |
| data.enable | `boolean` | 是否启用。 |
| data.bizTags | `string` | 业务标签。 |
| data.from | `string` | 来源。 |
| data.scope | `string` | 可见范围。 |
| data.labels | `map<string, string>` | 运行时标签到版本的映射。 |
| data.frontMatter | `map<string, string>` | 展示版本 SKILL.md 的 Front Matter；值使用解析器的字符串表示，不可用时为 `null`。 |
| data.frontMatterTruncated | `boolean` | Front Matter 自定义字段是否被省略或截短；Front Matter 不可用时为 `null`。 |
| data.editingVersion | `string` | 当前编辑版本。 |
| data.reviewingVersion | `string` | 当前评审版本。 |
| data.onlineCnt | `integer` | 在线版本数。 |
| data.downloadCount | `integer` | 下载次数。 |
| data.versions | `array<SkillVersionSummary>` | 版本摘要列表。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/skills?namespaceId=public&skillName=my-skill&version=1.0.0'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 7.2. 删除Skill
#### 接口描述
通过该接口，可以删除托管在Nacos上的Skill。

#### 起始版本

`3.2.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |
| `version` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/skills?namespaceId=public&skillName=my-skill&version=1.0.0'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.3. 更新Skill业务标签
#### 接口描述
通过该接口，可更新Skill的业务标签列表，无需变更版本状态。

#### 起始版本

`3.2.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/biz-tags`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |
| `bizTags` | `string` | **是** | 业务标签的 JSON 数组字符串，例如 `["tag1","tag2"]`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/skills/biz-tags' -d "namespaceId=public&skillName=my-skill&bizTags=bizTags"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.4. 创建Skill草稿版本
#### 接口描述
通过该接口，可基于某一已有版本或全新 SkillCard 创建草稿版本。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | 否 | - |
| `basedOnVersion` | `string` | 否 | - |
| `targetVersion` | `string` | 否 | - |
| `skillCard` | `string` | 否 | Skill 卡片 JSON 字符串；未设置 `basedOnVersion` 时必填。 |
| `commitMsg` | `string` | 否 | 草稿版本的提交说明。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 新草稿版本号。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/draft' -d "namespaceId=public&skillName=my-skill&targetVersion=1.0.0&skillCard={}&commitMsg=initial"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "1.0.0"
}
```


### 7.5. 更新Skill草稿内容
#### 接口描述
通过该接口，可更新当前草稿版本的 SkillCard 内容。

#### 起始版本

`3.2.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillCard` | `string` | **是** | 包含完整 Skill 信息的 Skill 卡片 JSON 字符串。 |
| `setAsLatest` | `boolean` | 否 | 已废弃的兼容参数，服务端忽略此值；`latest` 标签由服务端维护。 |
| `commitMsg` | `string` | 否 | 草稿版本的提交说明。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/skills/draft' -d "namespaceId=public&skillCard={}&commitMsg=update"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.6. 删除Skill草稿版本
#### 接口描述
通过该接口，可删除指定Skill的当前草稿版本。

#### 起始版本

`3.2.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/skills/draft?namespaceId=public&skillName=my-skill'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.7. 强制发布 Skill 版本
#### 接口描述
通过该接口，可绕过流水线校验强制发布 Skill 版本。

#### 起始版本

`3.2.1`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/force-publish`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |
| `version` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/force-publish' -d "namespaceId=public&skillName=my-skill&version=1.0.0"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.8. 更新Skill版本标签
#### 接口描述
通过该接口，可更新Skill的版本路由标签（如 latest 标签），无需变更版本状态。

#### 起始版本

`3.2.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/labels`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |
| `labels` | `string` | **是** | 运行时标签到版本的 JSON 对象字符串，例如 `{"stable":"1.0.0"}`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/skills/labels' -d "namespaceId=public&skillName=my-skill&labels=labels"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.9. 查询Skill列表
#### 接口描述
通过该接口，可以查询托管在Nacos上的Skill列表。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/list`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | 否 | - |
| `search` | `string` | 否 | 搜索模式：`blur`（模糊）或 `accurate`（精确）。 |
| `orderBy` | `string` | 否 | 排序字段及方向。 |
| `owner` | `string` | 否 | 按资源所有者筛选。 |
| `scope` | `string` | 否 | 按可见范围筛选。 |
| `bizTag` | `string` | 否 | 按业务标签筛选。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `Page<SkillSummary>` | Skill 分页结果。 |
| `data.totalCount` | `integer` | 符合条件的记录总数。 |
| `data.pageNumber` | `integer` | 当前页码。 |
| `data.pagesAvailable` | `integer` | 可用页数。 |
| `data.pageItems` | `array<SkillSummary>` | 当前页的 Skill 摘要，包含名称、描述、所有者、可见范围、启用状态、版本标签及下载次数等。 |
| `data.pageItems[].frontMatter` | `map<string, string>` | 展示版本 SKILL.md 的 Front Matter；值为字符串，不可用时为 `null`。 |
| `data.pageItems[].frontMatterTruncated` | `boolean` | Front Matter 自定义字段是否被省略或截短；不可用时为 `null`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/skills/list?pageNo=1&pageSize=10&namespaceId=public&skillName=my-skill&search=blur&orderBy=updateTime'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 7.10. 下线Skill
#### 接口描述
通过该接口，可对指定版本或整个Skill执行下线操作，使其不可被调用。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/offline`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |
| `scope` | `string` | 否 | 使用 `skill` 表示下线整个 Skill，否则表示下线指定版本。 |
| `version` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/offline' -d "namespaceId=public&skillName=my-skill&scope=scope&version=version"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.11. 上线Skill
#### 接口描述
通过该接口，可对指定版本或整个Skill执行上线操作，使其可被调用。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/online`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |
| `scope` | `string` | 否 | 使用 `skill` 表示上线整个 Skill，否则表示上线指定版本。 |
| `version` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/online' -d "namespaceId=public&skillName=my-skill&scope=scope&version=version"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.12. 发布Skill版本
#### 接口描述
通过该接口，可将审核通过的Skill版本正式发布。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/publish`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |
| `version` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/publish' -d "namespaceId=public&skillName=my-skill&version=1.0.0"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.13. 重新编辑 Skill 版本
#### 接口描述
通过该接口，可将已评审的 Skill 版本重新转为草稿。

#### 起始版本

`3.2.2`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/redraft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |
| `version` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/redraft' -d "namespaceId=public&skillName=my-skill&version=version"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.14. 更新Skill可见范围
#### 接口描述
通过该接口，可将Skill的可见范围设置为 PUBLIC（公开）或 PRIVATE（私有）。

#### 起始版本

`3.2.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/scope`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |
| `scope` | `string` | **是** | 资源可见范围：`PUBLIC` 或 `PRIVATE`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/skills/scope' -d "namespaceId=public&skillName=my-skill&scope=scope"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.15. 提交Skill版本审核
#### 接口描述
通过该接口，可将Skill草稿版本提交至流水线进行审核。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/submit`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |
| `version` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 已提交的版本号。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/submit' -d "namespaceId=public&skillName=my-skill&version=version"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "1.0.0"
}
```


### 7.16. 上传Skill（ZIP）
#### 接口描述
通过该接口，可通过ZIP文件上传Skill。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

请求体类型：`multipart/form-data`，请求体及其中的 `file` 字段均必填。示例使用 `-F`，由 curl 自动生成带 boundary 的 Content-Type。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/upload`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | 命名空间 ID；既可作为 Query 参数传递，也可作为 multipart 表单字段，默认值为 `public`。 |
| `overwrite` | `boolean` | 否 | 是否覆盖已有草稿；既可作为 Query 参数传递，也可作为 multipart 表单字段，默认值为 `false`。 |
| `targetVersion` | `string` | 否 | 上传后的目标版本；既可作为 Query 参数传递，也可作为 multipart 表单字段。 |
| `commitMsg` | `string` | 否 | 版本提交说明；既可作为 Query 参数传递，也可作为 multipart 表单字段。 |
| `uploadAction` | `string` | 否 | 上传动作；既可作为 Query 参数传递，也可作为 multipart 表单字段。 |
| `file` | `file` | **是** | multipart 表单中的 Skill ZIP 文件。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 上传成功的 Skill 名称。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/upload?namespaceId=public&overwrite=false&targetVersion=1.0.0&commitMsg=init&uploadAction=CREATE' -F "file=@/path/to/skill.zip" -F "overwrite=false" -F "namespaceId=public" -F "targetVersion=1.0.0" -F "commitMsg=init" -F "uploadAction=CREATE"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "my-skill"
}
```


### 7.17. 批量上传 Skill
#### 接口描述
通过该接口，可从包含多个 Skill 子目录的 ZIP 文件批量上传 Skill。

#### 起始版本

`3.2.2`

#### 请求方式

`POST`

请求体类型：`multipart/form-data`，请求体及其中的 `file` 字段均必填。示例使用 `-F`，由 curl 自动生成带 boundary 的 Content-Type。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/upload/batch`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | 命名空间 ID；既可作为 Query 参数传递，也可作为 multipart 表单字段，省略时使用默认命名空间。 |
| `overwrite` | `boolean` | 否 | 是否覆盖已有草稿；既可作为 Query 参数传递，也可作为 multipart 表单字段，默认值为 `false`。 |
| `file` | `file` | **是** | multipart 表单中包含多个 Skill 子目录的 ZIP 文件。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `BatchUploadResult` | 批量上传结果。 |
| data.succeeded | `array<string>` | 上传成功的 Skill 名称。 |
| data.failed | `array<FailedItem>` | 上传失败的条目。 |
| data.results | `array<BatchUploadItemResult>` | 每个上传条目的处理结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/upload/batch?namespaceId=public&overwrite=false' -F "namespaceId=public" -F "overwrite=false" -F "file=@/path/to/skills.zip"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 7.18. 查询Skill版本详情
#### 接口描述
通过该接口，可按命名空间、Skill名称和版本号查询指定版本的 Skill 详情。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/version`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |
| `version` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `Skill` | Skill 版本内容。 |
| data.namespaceId | `string` | 命名空间 ID。 |
| data.name | `string` | Skill 名称。 |
| data.description | `string` | Skill 描述。 |
| data.skillMd | `string` | SKILL.md 内容。 |
| data.resource | `map<string, SkillResource>` | 以资源标识为键的 Skill 资源映射。 |

`SkillResource.metadata` 为 `map<string, any>`，其值可以是任意 JSON 类型；`resource` 映射本身的值仍是具名类型 `SkillResource`。

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/skills/version?namespaceId=public&skillName=my-skill&version=1.0.0'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 7.19. 下载Skill版本 ZIP 包
#### 接口描述
通过该接口，可下载指定版本的 Skill ZIP 包。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/version/download`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `skillName` | `string` | **是** | - |
| `version` | `string` | 否 | - |

#### 返回数据

成功时返回 `application/zip` 二进制 ZIP 文件（`string`，`format: binary`），不使用 `Result` JSON 包装。

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/skills/version/download?namespaceId=public&skillName=my-skill&version=1.0.0' --output my-skill.zip
```

* 返回示例

```shell
unzip -l my-skill.zip
```

### 7.20. 预检 Skill 上传

#### 接口描述

通过该接口，可校验 ZIP 文件中的一个或多个 Skill 包，并返回每个包所需的上传动作。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`multipart/form-data`，请求体及其中的 `file` 字段均必填。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/skills/upload/precheck`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Query 参数或 multipart 表单字段；省略时使用默认命名空间。 |
| `file` | `file` | **是** | 包含一个或多个 Skill 包的 ZIP 文件。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `array<SkillUploadPrecheckResult>` | 每个 Skill 包的上传预检结果。 |

`SkillUploadPrecheckResult` 结构如下：

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `namespaceId` | `string` | 目标命名空间 ID。 |
| `entryPath` | `string` | Skill 包在 ZIP 中的入口路径。 |
| `skillName` | `string` | Skill 名称。 |
| `reason` | `string` | 预检结论说明。 |
| `owner` | `string` | 已有 Skill 的所有者。 |
| `maxPublishedVersion` | `string` | 当前已发布的最高版本。 |
| `parsedVersion` | `string` | 从包中解析出的版本。 |
| `targetVersion` | `string` | 建议上传的目标版本。 |
| `exists` | `boolean` | Skill 是否已存在。 |
| `editingVersion` | `string` | 当前编辑中的版本。 |
| `reviewingVersion` | `string` | 当前评审中的版本。 |
| `precheckCode` | `string` | 预检结果代码。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/upload/precheck?namespaceId=public' -F 'file=@/path/to/skills.zip'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "namespaceId": "public",
      "entryPath": "my-skill",
      "skillName": "my-skill",
      "targetVersion": "1.0.0",
      "exists": false,
      "precheckCode": "READY"
    }
  ]
}
```

## 8. AgentSpec 管理

AgentSpec 管理 API 提供 AgentSpec 的查询、草稿、发布、上下线、版本管理与 ZIP 上传能力。

### 8.1. 查询 AgentSpec
#### 接口描述
通过该接口，可按命名空间和名称查询 AgentSpec 的最新已发布版本。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |
| `version` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `AgentSpecMeta` | AgentSpec 元数据。 |
| data.namespaceId | `string` | 命名空间 ID。 |
| data.name | `string` | AgentSpec 名称。 |
| data.description | `string` | AgentSpec 描述。 |
| data.updateTime | `integer` | 最后更新时间。 |
| data.owner | `string` | AgentSpec 所有者。 |
| data.enable | `boolean` | AgentSpec 是否启用。 |
| data.bizTags | `string` | 业务标签。 |
| data.from | `string` | AgentSpec 来源。 |
| data.scope | `string` | 可见范围。 |
| data.labels | `map<string, string>` | AgentSpec 的版本标签。 |
| data.editingVersion | `string` | 正在编辑的版本。 |
| data.reviewingVersion | `string` | 正在评审的版本。 |
| data.onlineCnt | `integer` | 已上线版本数量。 |
| data.downloadCount | `integer` | 下载次数。 |
| data.writable | `boolean` | 当前用户是否可写该 AgentSpec。 |
| data.versions | `array<AgentSpecVersionSummary>` | AgentSpec 版本摘要列表。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agentspecs?namespaceId=public&agentSpecName=my-agent&version=1.0.0'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 8.2. 删除 AgentSpec
#### 接口描述
通过该接口，可删除指定命名空间和名称下的 AgentSpec 及其所有版本。

#### 起始版本

`3.2.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/agentspecs?namespaceId=public&agentSpecName=my-agent'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.3. 更新 AgentSpec 业务标签
#### 接口描述
通过该接口，可更新 AgentSpec 的业务标签列表，无需变更版本状态。

#### 起始版本

`3.2.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/biz-tags`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |
| `bizTags` | `string` | **是** | 业务标签的 JSON 数组字符串，例如 `["tag1","tag2"]`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agentspecs/biz-tags' -d "namespaceId=public&agentSpecName=my-agent&bizTags=bizTags"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.4. 创建 AgentSpec 草稿版本
#### 接口描述
通过该接口，可基于某一已有版本创建 AgentSpec 草稿版本。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |
| `basedOnVersion` | `string` | 否 | - |
| `targetVersion` | `string` | 否 | 新草稿的目标版本。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 新草稿版本号。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/draft' -d "namespaceId=public&agentSpecName=my-agent&targetVersion=1.0.0"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "1.0.0"
}
```


### 8.5. 更新 AgentSpec 草稿内容
#### 接口描述
通过该接口，可更新当前 AgentSpec 草稿版本的卡片内容。

#### 起始版本

`3.2.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecCard` | `string` | **是** | 包含完整 AgentSpec 信息的 AgentSpec 卡片 JSON 字符串。 |
| `setAsLatest` | `boolean` | 否 | 已废弃的兼容参数，服务端忽略此值；`latest` 标签由服务端维护。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agentspecs/draft' -d "namespaceId=public&agentSpecCard={}"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.6. 删除 AgentSpec 草稿版本
#### 接口描述
通过该接口，可删除指定 AgentSpec 的当前草稿版本。

#### 起始版本

`3.2.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/agentspecs/draft?namespaceId=public&agentSpecName=my-agent'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.7. 强制发布 AgentSpec 版本
#### 接口描述
通过该接口，可绕过流水线校验强制发布 AgentSpec 版本。

#### 起始版本

`3.2.1`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/force-publish`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |
| `version` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/force-publish' -d "namespaceId=public&agentSpecName=my-agent&version=1.0.0"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.8. 更新 AgentSpec 版本标签
#### 接口描述
通过该接口，可更新 AgentSpec 的版本路由标签（如 latest 标签），无需变更版本状态。

#### 起始版本

`3.2.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/labels`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |
| `labels` | `string` | **是** | 运行时标签到版本的 JSON 对象字符串，例如 `{"stable":"1.0.0"}`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agentspecs/labels' -d "namespaceId=public&agentSpecName=my-agent&labels=labels"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.9. 查询 AgentSpec 列表
#### 接口描述
通过该接口，可按命名空间和名称分页查询 AgentSpec 列表。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/list`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | 否 | - |
| `search` | `string` | 否 | 搜索模式：`accurate`（精确）或 `blur`（模糊）。 |
| `orderBy` | `string` | 否 | 排序字段及方向。 |
| `owner` | `string` | 否 | 按资源所有者筛选。 |
| `scope` | `string` | 否 | 按可见范围筛选。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `Page<AgentSpecSummary>` | AgentSpec 分页结果。 |
| `data.totalCount` | `integer` | 符合条件的记录总数。 |
| `data.pageNumber` | `integer` | 当前页码。 |
| `data.pagesAvailable` | `integer` | 可用页数。 |
| `data.pageItems` | `array<AgentSpecSummary>` | 当前页的 AgentSpec 摘要，包含名称、描述、所有者、可见范围、启用状态、版本标签及下载次数等。 |
| `data.pageItems[].namespaceId` | `string` | AgentSpec 所属命名空间 ID。 |
| `data.pageItems[].name` | `string` | AgentSpec 名称。 |
| `data.pageItems[].description` | `string` | AgentSpec 描述。 |
| `data.pageItems[].updateTime` | `integer` | 最后更新时间。 |
| `data.pageItems[].owner` | `string` | AgentSpec 所有者。 |
| `data.pageItems[].enable` | `boolean` | AgentSpec 是否启用。 |
| `data.pageItems[].bizTags` | `string` | 业务标签。 |
| `data.pageItems[].from` | `string` | AgentSpec 来源。 |
| `data.pageItems[].scope` | `string` | 可见范围。 |
| `data.pageItems[].labels` | `map<string, string>` | 版本标签。 |
| `data.pageItems[].editingVersion` | `string` | 正在编辑的版本。 |
| `data.pageItems[].reviewingVersion` | `string` | 正在评审的版本。 |
| `data.pageItems[].onlineCnt` | `integer` | 已上线版本数量。 |
| `data.pageItems[].downloadCount` | `integer` | 下载次数。 |
| `data.pageItems[].writable` | `boolean` | 当前用户是否可写。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agentspecs/list?pageNo=1&pageSize=10&namespaceId=public&agentSpecName=my-agent&search=blur&orderBy=updateTime'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 8.10. 下线 AgentSpec
#### 接口描述
通过该接口，可对指定版本或整个 AgentSpec 执行下线操作，使其不可被调用。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/offline`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |
| `scope` | `string` | 否 | 使用 `agentspec` 表示下线整个 AgentSpec，否则表示下线指定版本。 |
| `version` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/offline' -d "namespaceId=public&agentSpecName=my-agent&scope=scope&version=version"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.11. 上线 AgentSpec
#### 接口描述
通过该接口，可对指定版本或整个 AgentSpec 执行上线操作，使其可被调用。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/online`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |
| `scope` | `string` | 否 | 使用 `agentspec` 表示上线整个 AgentSpec，否则表示上线指定版本。 |
| `version` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/online' -d "namespaceId=public&agentSpecName=my-agent&scope=scope&version=version"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.12. 发布 AgentSpec 版本
#### 接口描述
通过该接口，可将审核通过的 AgentSpec 版本正式发布。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/publish`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |
| `version` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/publish' -d "namespaceId=public&agentSpecName=my-agent&version=1.0.0"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.13. 重新编辑 AgentSpec 版本
#### 接口描述
通过该接口，可将已评审的 AgentSpec 版本重新转为草稿。

#### 起始版本

`3.2.2`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/redraft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |
| `version` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/redraft' -d "namespaceId=public&agentSpecName=my-agent&version=version"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.14. 更新 AgentSpec 可见范围
#### 接口描述
通过该接口，可将 AgentSpec 的可见范围设置为 PUBLIC（公开）或 PRIVATE（私有）。

#### 起始版本

`3.2.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/scope`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |
| `scope` | `string` | **是** | 资源可见范围：`PUBLIC` 或 `PRIVATE`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 操作结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agentspecs/scope' -d "namespaceId=public&agentSpecName=my-agent&scope=scope"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.15. 提交 AgentSpec 版本审核
#### 接口描述
通过该接口，可将 AgentSpec 草稿版本提交至流水线进行审核。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/submit`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |
| `version` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 已提交的版本号。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/submit' -d "namespaceId=public&agentSpecName=my-agent&version=version"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "1.0.0"
}
```


### 8.16. 上传 AgentSpec
#### 接口描述
通过该接口，可上传 ZIP 格式的 AgentSpec 包，自动解析并创建或更新 AgentSpec。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

请求体类型：`multipart/form-data`，请求体及其中的 `file` 字段均必填。示例使用 `-F`，由 curl 自动生成带 boundary 的 Content-Type。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/upload`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | 命名空间 ID；既可作为 Query 参数传递，也可作为 multipart 表单字段，默认值为 `public`。 |
| `overwrite` | `boolean` | 否 | 是否覆盖已有草稿；既可作为 Query 参数传递，也可作为 multipart 表单字段，默认值为 `false`。 |
| `file` | `file` | **是** | multipart 表单中的 AgentSpec ZIP 文件。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `string` | 上传成功的 AgentSpec 名称。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/upload?namespaceId=public&overwrite=false' -F "namespaceId=public" -F "overwrite=false" -F "file=@/path/to/skills.zip"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": "my-agentspec"
}
```


### 8.17. 查询 AgentSpec 版本
#### 接口描述
通过该接口，可按命名空间、名称和版本号查询指定版本的 AgentSpec 详情。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/agentspecs/version`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `agentSpecName` | `string` | **是** | - |
| `version` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `AgentSpec` | AgentSpec 版本内容。 |
| data.namespaceId | `string` | 命名空间 ID。 |
| data.name | `string` | AgentSpec 名称。 |
| data.description | `string` | AgentSpec 描述。 |
| data.bizTags | `string` | 业务标签。 |
| data.content | `string` | AgentSpec 内容。 |
| data.resource | `map<string, AgentSpecResource>` | 以资源标识为键的 AgentSpec 资源映射。 |

`AgentSpecResource.metadata` 为 `map<string, any>`，其值可以是任意 JSON 类型；`resource` 映射本身的值仍是具名类型 `AgentSpecResource`。

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agentspecs/version?namespaceId=public&agentSpecName=my-agent&version=1.0.0'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

## 9. Pipeline 管理

Pipeline 管理 API 提供 Pipeline 执行记录列表、详情与实例查询能力。

### 9.1. 查询 Pipeline 执行记录列表
#### 接口描述
通过该接口，可按资源类型、资源名称、命名空间和版本分页查询 Pipeline 执行记录。

#### 起始版本

`3.2.1`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/pipelines`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `resourceType` | `string` | **是** | - |
| `resourceName` | `string` | 否 | - |
| `namespaceId` | `string` | 否 | - |
| `version` | `string` | 否 | - |
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `Page<PipelineExecution>` | 发布流水线执行记录的分页结果。 |
| `data.totalCount` | `integer` | 符合条件的记录总数。 |
| `data.pageNumber` | `integer` | 当前页码。 |
| `data.pagesAvailable` | `integer` | 可用页数。 |
| `data.pageItems` | `array<PipelineExecution>` | 当前页的执行记录；字段见下方的执行详情接口。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/pipelines?resourceType=skill&resourceName=my-skill&namespaceId=public&version=1.0.0&pageNo=1&pageSize=10'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 9.2. 查询 Pipeline 执行记录
#### 接口描述
通过该接口，可按 Pipeline ID 查询 Pipeline 执行记录详情。

#### 起始版本

`3.2.1`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/pipelines/detail`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `pipelineId` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `PipelineExecution` | 发布流水线执行详情。 |
| `data.executionId` | `string` | 执行记录 ID。 |
| `data.resourceType` | `string` | AI 资源类型。 |
| `data.resourceName` | `string` | AI 资源名称。 |
| `data.namespaceId` | `string` | 资源所属命名空间。 |
| `data.version` | `string` | 提交的资源版本。 |
| `data.status` | `string` | 执行状态：`IN_PROGRESS`、`APPROVED` 或 `REJECTED`。 |
| `data.pipeline` | `array<PipelineNodeResult>` | 各流水线节点的执行结果。 |
| `data.createTime` | `integer` | 创建时间。 |
| `data.updateTime` | `integer` | 更新时间。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/pipelines/detail?pipelineId=pipeline-001'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 9.3. 查询 Pipeline 执行记录列表
#### 接口描述
通过该接口，可按资源类型、资源名称、命名空间和版本分页查询 Pipeline 执行记录。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/pipelines/list`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `resourceType` | `string` | **是** | - |
| `resourceName` | `string` | 否 | - |
| `namespaceId` | `string` | 否 | - |
| `version` | `string` | 否 | - |
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `Page<PipelineExecution>` | 发布流水线执行记录的分页结果。 |
| `data.totalCount` | `integer` | 符合条件的记录总数。 |
| `data.pageNumber` | `integer` | 当前页码。 |
| `data.pagesAvailable` | `integer` | 可用页数。 |
| `data.pageItems` | `array<PipelineExecution>` | 当前页的执行记录；字段见下方的执行详情接口。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/pipelines/list?resourceType=skill&resourceName=my-skill&namespaceId=public&version=1.0.0&pageNo=1&pageSize=10'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 9.4. 查询 Pipeline 执行记录
#### 接口描述
通过该接口，可按 Pipeline ID 查询 Pipeline 执行记录详情。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/pipelines/{pipelineId}`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `pipelineId` | `string` | **是** | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `PipelineExecution` | 发布流水线执行详情。 |
| `data.executionId` | `string` | 执行记录 ID。 |
| `data.resourceType` | `string` | AI 资源类型。 |
| `data.resourceName` | `string` | AI 资源名称。 |
| `data.namespaceId` | `string` | 资源所属命名空间。 |
| `data.version` | `string` | 提交的资源版本。 |
| `data.status` | `string` | 执行状态：`IN_PROGRESS`、`APPROVED` 或 `REJECTED`。 |
| `data.pipeline` | `array<PipelineNodeResult>` | 各流水线节点的执行结果。 |
| `data.createTime` | `integer` | 创建时间。 |
| `data.updateTime` | `integer` | 更新时间。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/pipelines/{pipelineId}'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

## 10. AI 资源导入

AI 资源导入 API 提供外部 AI 资源导入源查询、搜索、校验与执行能力。

API 的 `sourceId` 等于 managed `pluginName`，当前固定为 `mcp-official`、`mcp-registry-protocol`、`skills-sh` 或 `skills-well-known`。来源描述中的 `pluginName` 字段仍表示 importerType，不是 sourceId。Next Console 保持 `mcp-official` 与 `skills-sh` 原有展示名称和搜索—选择—校验—导入体验，但不再支持 preset 或复制 endpoint。

### 10.1. 执行 AI 资源导入
#### 接口描述
通过该接口，可导入选中的外部 AI 资源。

#### 起始版本

`3.2.2`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/import/execute`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `resourceType` | `string` | **是** | - |
| `sourceId` | `string` | **是** | - |
| `selectedItems` | `string` | **是** | 选中导入项的 JSON 数组字符串，例如 `[{"id":"demo"}]`。 |
| `overwriteExisting` | `boolean` | 否 | - |
| `skipInvalid` | `boolean` | 否 | - |
| `validationToken` | `string` | 否 | - |
| `options` | `string` | 否 | 导入选项的 JSON 对象字符串，例如 `{"owner":"alibaba"}`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `AiResourceImportExecuteResponse` | 导入执行结果。 |
| data.success | `boolean` | 是否执行成功。 |
| data.totalCount | `integer` | 导入条目总数。 |
| data.successCount | `integer` | 成功条目数。 |
| data.failedCount | `integer` | 失败条目数。 |
| data.skippedCount | `integer` | 跳过条目数。 |
| data.results | `array<AiResourceImportResultItem>` | 每个条目的执行结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/import/execute' -d "namespaceId=namespaceId&resourceType=resourceType&sourceId=sourceId&selectedItems=selectedItems&overwriteExisting=overwriteExisting&skipInvalid=skipInvalid&validationToken=validationToken&options=options"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 10.2. 搜索外部 AI 资源
#### 接口描述
通过该接口，可从指定导入源搜索可导入的外部 AI 资源。

#### 起始版本

`3.2.2`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/import/search`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `resourceType` | `string` | **是** | - |
| `sourceId` | `string` | **是** | - |
| `query` | `string` | 否 | - |
| `cursor` | `string` | 否 | - |
| `limit` | `integer` | 否 | - |
| `options` | `string` | 否 | 导入选项的 JSON 对象字符串，例如 `{"owner":"alibaba"}`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `AiResourceImportSearchResponse` | 外部资源搜索结果。 |
| data.sourceId | `string` | 导入源标识。 |
| data.resourceType | `string` | 资源类型。 |
| data.nextCursor | `string` | 下一页查询游标。 |
| data.hasMore | `boolean` | 是否还有更多结果。 |
| data.items | `array<AiResourceImportCandidateItem>` | 候选资源条目。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/import/search' -d "namespaceId=namespaceId&resourceType=resourceType&sourceId=sourceId&query=query&cursor=cursor&limit=limit&options=options"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 10.3. 查询 AI 资源导入源
#### 接口描述
通过该接口，可查询当前配置的 AI 资源导入源。

#### 起始版本

`3.2.2`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/import/sources`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `resourceType` | `string` | 否 | - |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `array<AiResourceImportSourceInfo>` | 可用的 AI 资源导入源列表。 |
| data[].sourceId | `string` | 导入源标识。 |
| data[].displayName | `string` | 展示名称。 |
| data[].description | `string` | 导入源描述。 |
| data[].pluginName | `string` | 提供导入源的插件名称。 |
| data[].resourceTypes | `array<string>` | 支持的资源类型。 |
| data[].enabled | `boolean` | 是否启用。 |
| data[].capabilities | `array<string>` | 支持的能力。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/import/sources?resourceType=skill'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": []
}
```


### 10.4. 校验 AI 资源导入项
#### 接口描述
通过该接口，可校验选中的外部 AI 资源是否可导入。

#### 起始版本

`3.2.2`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/import/validate`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | - |
| `resourceType` | `string` | **是** | - |
| `sourceId` | `string` | **是** | - |
| `selectedItems` | `string` | **是** | 选中导入项的 JSON 数组字符串，例如 `[{"id":"demo"}]`。 |
| `overwriteExisting` | `boolean` | 否 | - |
| `options` | `string` | 否 | 导入选项的 JSON 对象字符串，例如 `{"owner":"alibaba"}`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `AiResourceImportValidateResponse` | 导入校验结果。 |
| data.sourceId | `string` | 导入源标识。 |
| data.resourceType | `string` | 资源类型。 |
| data.validationToken | `string` | 执行导入时使用的校验令牌。 |
| data.items | `array<AiResourceImportValidationItem>` | 各条目的校验结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/import/validate' -d "namespaceId=namespaceId&resourceType=resourceType&sourceId=sourceId&selectedItems=selectedItems&overwriteExisting=overwriteExisting&options=options"
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

## 11. Copilot

Copilot 相关 API 提供配置获取/保存、Prompt 调试与优化、Skill 生成与优化等能力（部分接口为 SSE 流式返回）。

### 11.1. 获取Copilot配置

#### 接口描述

获取当前 Copilot 配置。返回值包含已保存字段、脱敏后的模型连接列表、生效选择及当前实际路由到的连接。从 Nacos 3.4.0 起，返回值还包含 `writeEnabled`，表示响应节点启动时读取的配置写入开关。关闭写入不影响配置读取或正常的 Copilot 调用。

已保存的 apiKey 始终以掩码返回，连接列表中不包含任何凭据。旧连接凭据按部署 > 已存 > `COPILOT_API_KEY` 解析；最高声明层的清除阻断更低来源，已存清除不能抹掉部署密钥。没有真实旧配置声明时，不返回虚构的 `LEGACY` 连接。

`selectedConnection`、`effectiveSelectedConnection` 的合法选择及 `activeConnection`、`connections[].name` 的 ID 使用 canonical ID：去除首尾空白，按 `Locale.ROOT` 转小写，再移除 `-` 与 `_`，结果只含小写 ASCII 字母和数字。部署或已存的非法非空选择保留原值及来源用于诊断，并告警回退，不视为 `自动` 清除或可路由 ID。例如 `Prod-Qwen`、`prod-qwen`、`prod_qwen` 与 `prodqwen` 均表示 `prodqwen`。归一化由后端共享的 `CopilotConnectionIdUtil` 完成；UI 直接提交后端返回的 ID，`displayName` 是独立展示名。GET 会将已存选择归一化后返回，但不会重写存储文档。详见 [Copilot 连接 ID](../copilot/#21-连接-id)。

运行状态和刷新只作用于当前节点；一个控制台保存不会隐式刷新另一个。各节点需要相同的 provider 依赖和配置，并对齐存储服务地址、命名空间及权限。删除部署配置项需要重启，之后已存值才能生效；详见 [Copilot 配置优先级与刷新](../copilot/#4-配置优先级与刷新)。

#### 起始版本

`3.2.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/copilot/config`

#### 请求参数

无

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `ConsoleCopilotConfig` | Copilot 配置视图。 |
| data.writeEnabled | `boolean` | 当前节点是否开启已废弃的配置 POST 接口。3.4.0 默认 `false`；不代表调用方权限或 Copilot 是否可用。 |
| data.apiKey | `string` | 已保存 apiKey 的掩码；未保存密钥时为 `null`。开启写入后，原样提交或省略该字段可保留已存密钥。 |
| data.model | `string` | 已保存的模型标识，用于已废弃的 legacy 连接。 |
| data.studioUrl | `string` | 关联的 Studio 服务地址。 |
| data.studioProject | `string` | 关联的 Studio 项目标识。 |
| data.selectedConnection | `string` | 合法已存选择的 canonical ID，或保留的非法原值用于诊断。GET 不重写文档；`null` 表示没有已存选择。 |
| data.effectiveSelectedConnection | `string` | 合法生效选择的 canonical ID，或保留的非法原值用于诊断；当部署配置声明选择时，可能与 `selectedConnection` 不同。 |
| data.selectedConnectionSource | `string` | 生效选择的来源：部署配置声明了 `nacos.copilot.selectedConnection` 时为 `DEPLOYMENT`，控制台保存值生效时为 `STORED`，未配置选择时为 `NONE`。部署配置的值为空白表示清除，已存选择不再生效，来源为 `NONE`。 |
| data.activeConnection | `string` | 当前实际路由到的连接的 canonical ID；没有可用连接，或 Copilot 被 `nacos.copilot.enabled=false` 关闭时为 `null`。关闭状态下连接列表仍会返回。 |
| data.connections | `Array<CopilotConnectionInfo>` | 当前节点已知的模型连接。 |
| data.connections[].name | `string` | 连接的 canonical ID，仅含小写 ASCII 字母和数字，例如 `prodqwen`。 |
| data.connections[].providerId | `string` | 模型提供方标识。 |
| data.connections[].displayName | `string` | 连接展示名。 |
| data.connections[].model | `string` | 连接使用的模型标识。 |
| data.connections[].source | `string` | `DEPLOYMENT` 表示来自 `nacos.copilot.connections.*`，`LEGACY` 表示已废弃的 apiKey/model 连接。 |
| data.connections[].enabled | `boolean` | 连接是否启用。 |
| data.connections[].configValid | `boolean` | 声明是否满足连接契约。被禁用、缺少凭据或提供方不可达仍属于合法声明。 |
| data.connections[].invalidReason | `string` | 声明非法时的诊断原因。 |
| data.connections[].apiKeyConfigured | `boolean` | 连接是否配置了凭据；凭据本身不会返回。 |
| data.connections[].actualSource | `string` | 凭据实际生效来源：legacy 连接使用 `COPILOT_API_KEY` 时为 `ENVIRONMENT`，密钥来自部署配置时为 `DEPLOYMENT`，来自控制台保存值时为 `CONSOLE`，没有凭据时为 `null`。只暴露来源，不暴露值。 |

:::note
**迁移说明：**Nacos 3.4.0 是首个使用该响应格式的版本：`connections[].available` 改为 `connections[].configValid`，`connections[].unavailableReason` 改为 `connections[].invalidReason`。控制台 UI、API 客户端和自定义集成需要与服务端一起升级；旧客户端检查 `connection.available !== false` 时会把缺失字段当作成功，即使服务端返回 `configValid: false`。新字段仅用于配置诊断，声明合法不代表模型调用一定成功。
:::

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/copilot/config'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "writeEnabled": false,
    "apiKey": "qw******ey",
    "model": "qwen-max",
    "studioUrl": "http://127.0.0.1:8080",
    "studioProject": "NacosCopilot",
    "selectedConnection": "prodqwen",
    "effectiveSelectedConnection": "prodqwen",
    "selectedConnectionSource": "STORED",
    "activeConnection": "prodqwen",
    "connections": [
      {
        "name": "prodqwen",
        "providerId": "dashscope",
        "displayName": "Production Qwen",
        "model": "qwen-max",
        "source": "DEPLOYMENT",
        "enabled": true,
        "configValid": true,
        "apiKeyConfigured": true,
        "actualSource": "DEPLOYMENT"
      }
    ]
  }
}
```

已存文档无法读取或不是合法 JSON 对象时，返回 HTTP 503 / `SERVER_ERROR`，不返回凭证细节或虚构默认值。JSON 后有多余内容也视为非法文档。开启写入后，保存遇到非法的已存文档会在写入前拒绝请求。

### 11.2. 保存Copilot配置

#### 接口描述

:::caution
**从 Nacos 3.4.0 起已废弃且默认关闭。** 该接口仅为临时兼容保留，将在未来版本移除，具体版本尚未公布。请将模型和凭据迁移到 `nacos.copilot.connections.<name>.*`，将连接选择迁移到 `nacos.copilot.selectedConnection`，将 Studio 设置迁移到 `nacos.copilot.studioUrl` 和 `nacos.copilot.studioProject`。
:::

布尔配置项 `nacos.copilot.console-config-write-enabled` 默认为 `false`。需要临时兼容时，请在部署配置中设置 `nacos.copilot.console-config-write-enabled=true`，并重启每个提供该 API 的 Console 或 merged 实例。该配置项只在启动时读取，不支持热更新。详见[迁移指引](../copilot/#61-临时兼容控制台写入)。

写入关闭时，通过鉴权的合法请求返回 HTTP 403，Nacos 错误码为 `40001`（`API_FUNCTION_DISABLED`），并提示调用方改用部署配置。仅更改 `selectedConnection` 的请求也会被拒绝。不改变已存配置或运行时配置；已有设置和凭据仍按既有优先级和显式清除规则读取。

开启写入后，既有鉴权、补丁合并和凭据脱敏规则仍适用。仅处理 `apiKey`、`model`、`studioUrl`、`studioProject`、`selectedConnection`；其他字段（包括 `enabled`、`defaultNamespace`）会被忽略。只修改提交的字段；未提交字段和已存 JSON `null` 清除声明会保留，不用部署值或默认值回填。未提交 `selectedConnection` 的无关补丁会保留该字段的原始已存声明，不因 GET 返回 canonical ID 而改写。即使没有运行时 `LEGACY` 连接，废弃的 `apiKey` 与 `model` 也可以编辑。

保存依次校验、读取已存文档、持久化补丁，再解析并原子激活新快照。已有文档时，本地和远程都以其 MD5 做 CAS 条件更新，冲突时重新读取并应用补丁；文档缺失时首次采用普通创建或更新发布，不保证并发首次发布互不覆盖。持久化前读取失败时拒绝保存，不写入；持久化失败时运行状态不变。运行时激活异常返回 HTTP 500 / `SERVER_ERROR`，说明 "stored but not activated" 并附脱敏原因：文档已保存，但当前节点保留上一份快照，直到再次刷新。持久化后本地读取偶发失败仍是延后处理的缺口，只记录日志，不做补偿，也不引入新状态协议。

`selectedConnection` 仅校验 ID 语法，以及是否指向最近一次配置刷新所得连接表中的已声明连接。被禁用、声明非法或缺少凭据的连接会被接受；可用性在发送请求时判定。保存会持久化，然后重建并重新发布本节点快照，不进行 DNS 查询、提供方探测或 Studio 等待。当 `legacy` 已存在于最近一次刷新的连接表时，新增已存密钥并在同一请求中选择它是合法的；否则需在下次刷新后再选择。清除已存密钥同时保留同一选择是允许的，保存成功后连接不会进入待校验状态。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

请求体类型：`application/json`，请求体必填。请求示例中需使用 `-H 'Content-Type: application/json'`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/copilot/config`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `apiKey` | `string` | 否 | 已存密钥的三态操作：省略或提交掩码值表示保留已存密钥；提交新值表示替换；提交空字符串表示清除已存密钥，并让 legacy 连接不再回退到 `COPILOT_API_KEY`。没有已存密钥时提交空值是无操作。 |
| `model` | `string` | 否 | 已废弃的 legacy 连接使用的模型标识；省略时保留已有值。 |
| `studioUrl` | `string` | 否 | 关联的 AgentScope Studio 服务地址；省略时保留已存声明或缺失状态，不回填默认值。 |
| `studioProject` | `string` | 否 | 关联的 AgentScope Studio 项目标识；省略时保留已存声明或缺失状态，不回填默认值。 |
| `selectedConnection` | `string` | 否 | 路由使用的连接 ID。非空值先去除首尾空白，再校验仅含 ASCII 字母、数字、`-`、`_` 且至少有一个字母或数字；按 `Locale.ROOT` 转小写并移除 `-`、`_`，保存 canonical ID。空串或纯空白为 `自动` 保存 JSON `null` 清除声明，保存其他字段时仍保留。省略字段或提交 JSON `null` 保留已存选择。部署选择仍优先生效。语法不合法，或归一化后未指向任何已声明连接时返回 HTTP 400；被禁用、声明非法或缺少凭据的连接会被接受。省略字段时保留原始已存选择声明。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| data | `boolean` | 是否保存成功。 |

#### 示例

* 请求示例（需临时开启写入）

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/copilot/config' \
  -H 'Content-Type: application/json' \
  -d '{"selectedConnection":"prodqwen","apiKey":"your-api-key","model":"qwen-max","studioUrl":"http://127.0.0.1:8080","studioProject":"NacosCopilot"}'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 11.3. 流式调试Prompt

#### 接口描述

通过该接口，可使用用户输入流式调试Prompt并返回模型响应，返回SSE流。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

请求体类型：`application/json`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/copilot/prompt/debug`

#### 请求参数

| 参数名       | 类型     | 必填 | 参数描述     |
|-----------|--------|----|----------|
| `userInput` | `string` | 否 | 用户输入内容。 |
| `prompt`    | `string` | 否 | 待调试的 Prompt。 |

#### 返回数据

无（SSE 流式返回）

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/copilot/prompt/debug' -H 'Content-Type: application/json' -d '{"userInput":"","prompt":""}'
```

* 返回示例

```json
{}
```

### 11.4. 流式优化Prompt

#### 接口描述

通过该接口，可流式优化Prompt，返回SSE流。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

请求体类型：`application/json`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/copilot/prompt/optimize`

#### 请求参数

| 参数名              | 类型     | 必填 | 参数描述        |
|------------------|--------|----|-------------|
| `optimizationGoal` | `string` | 否 | 优化目标。       |
| `prompt`           | `string` | 否 | 待优化的 Prompt。 |

#### 返回数据

无（SSE 流式返回）

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/copilot/prompt/optimize' -H 'Content-Type: application/json' -d '{"optimizationGoal":"","prompt":""}'
```

* 返回示例

```json
{}
```

### 11.5. 流式生成Skill

#### 接口描述

通过该接口，可基于背景信息流式生成Skill，返回SSE流。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

请求体类型：`application/json`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/copilot/skill/generate`

#### 请求参数

| 参数名                | 类型     | 必填 | 参数描述           |
|--------------------|--------|----|----------------|
| `backgroundInfo`     | `string` | 否 | 背景信息。           |
| `selectedMcpTools`   | `array<map<string, object>>` | 否 | 选中的 MCP 工具。      |
| `conversationHistory` | `ConversationHistory` | 否 | 对话历史。           |

#### 返回数据

无（SSE 流式返回）

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/copilot/skill/generate' -H 'Content-Type: application/json' -d '{"backgroundInfo":"","selectedMcpTools":"","conversationHistory":""}'
```

* 返回示例

```json
{}
```

### 11.6. 流式优化Skill

#### 接口描述

通过该接口，可基于目标与对话历史流式优化Skill，返回SSE流。

#### 起始版本

`3.2.0`

#### 请求方式

`POST`

请求体类型：`application/json`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/copilot/skill/optimize`

#### 请求参数

| 参数名                | 类型     | 必填 | 参数描述           |
|--------------------|--------|----|----------------|
| `conversationHistory` | `ConversationHistory` | 否 | 对话历史。           |
| `targetFileName`      | `string` | 否 | 目标文件名。          |
| `optimizationGoal`    | `string` | 否 | 优化目标。           |
| `skill`               | `Skill` | 否 | 待优化的 Skill 定义。   |
| `selectedMcpTools`   | `array<map<string, object>>` | 否 | 选中的 MCP 工具。      |

#### 返回数据

无（SSE 流式返回）

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/copilot/skill/optimize' -H 'Content-Type: application/json' -d '{"conversationHistory":"","targetFileName":"","optimizationGoal":"","skill":"","selectedMcpTools":""}'
```

* 返回示例

```json
{}
```

## 12. Agent 管理

Agent 管理 API 提供 Agent 定义、草稿、版本流转、运行时端点和分页查询能力。Agent 名称和版本号均按原值区分大小写；版本号格式为 `MAJOR.MINOR.PATCH[-PRERELEASE]`，不接受 `+BUILD` 元数据。

这套 Agent 管理 API 是后续推荐的统一集成方向，未来将逐步替代现有 A2A 管理 API。新接入的用户和 SDK 应优先对接并兼容 Agent 管理 API，避免为新集成继续依赖旧 A2A API；已有 A2A 集成可依据后续版本发布和迁移说明逐步切换。这里描述的是管理 API 的演进，不表示 A2A 协议本身已废弃。

本节的 `AgentProvider` 和 `AgentVersionDetail` 属于 **Agent 管理模型**。它们与 A2A 注册中心中同名的 Swagger Schema 不是同一结构：这里的 `AgentProvider` 使用 `name`、`url`，这里的 `AgentVersionDetail` 包含完整版本元数据和调用接口。当前 Swagger 因 Java 类型同名会将这两个 Schema 错误地指向 A2A 模型，阅读本节时应以如下结构为准。

常用命名类型关系如下：

| 类型 | 结构或关键字段 |
|------|----------------|
| `AgentOverview` | `agent: AgentSummary`、`versionPage: Page<AgentVersionSummary>` |
| `AgentSummary` | `namespaceId`、`agentName`、`displayName`、`description`、`iconUrl`、`provider: AgentProvider`、`tags: array<string>`、`extensions: map<string, any>`、`status`、`owner`、`scope`、`versionInfo: AgentVersionInfo`、`metaVersion`、`createTime`、`updateTime` |
| `AgentProvider` | `name: string`、`url: string` |
| `AgentVersionInfo` | `editingVersion`、`reviewingVersion`、`onlineVersions: array<AgentVersionSummary>`、`labels: map<string, string>`；默认版本读取 `labels.latest` |
| `AgentVersionSummary` | `version`、`status`、`publishPipelineInfo`、`author`、`changeDescription`、`contentDigest`、`labels: array<string>`、`protocols: array<string>`、`createTime`、`updateTime` |
| `AgentVersionDetail` | 包含 `AgentVersionSummary` 的字段，以及 `namespaceId`、`agentName`、`callInterfaces: array<AgentCallInterface>` |
| `ConsoleRuntimeEndpointView` | `runtimeEndpointSnapshot: RuntimeEndpointSnapshot`、`namingServiceRef: NamingServiceRef` |

`AgentCallInterface` 及端点集合结构如下：

| 字段 | 类型 | 描述 |
|------|------|------|
| `protocol` | `string` | 协议标识；同一版本内唯一。 |
| `protocolVersion` | `string` | 协议版本。 |
| `descriptorMediaType` | `string` | `nativeDescriptor` 的媒体类型。 |
| `nativeDescriptor` | `object` | 完整的协议原生描述符；仅该字段因内容由协议决定而保留为 `object`。 |
| `endpointSourceOrder` | `array<string>` | 端点来源优先级；元素为 `RUNTIME` 或 `DECLARED`，不可重复。 |
| `endpointSets` | `array<EndpointSet>` | 按来源组织的端点集合。 |

`EndpointSet` 包含 `source`（`DECLARED` 或 `RUNTIME`）、`sourceRevision`、`lastUpdatedTime` 和 `endpoints: array<Endpoint>`。`Endpoint` 包含 `uri: string`、`transport: string`、`priority: integer`、`weight: number`、`metadata: map<string, string>`、`enabled: boolean`、`healthy: boolean` 和 `bindings: array<RuntimeVersionBinding>`。

运行时端点命名类型关系如下：

| 类型 | 结构或关键字段 |
|------|----------------|
| `RuntimeEndpointSnapshot` | `namespaceId`、`agentName`、可选 `version`、`callInterface: AgentCallInterface`；运行端点位于 `callInterface.endpointSets[].endpoints[]` |
| `RuntimeVersionBinding` | `runtimeVersion`、`versionRange` |
| `NamingServiceRef` | `namespaceId`、`groupName`、`serviceName` |

Agent 资源状态仅支持 `enable`、`disable`；Agent 版本状态为 `draft`、`reviewing`、`reviewed`、`online`、`offline`。版本状态转换见 [AI 资源生命周期](../user/ai/ai-resource-lifecycle.md)。新资源在内置可见性策略下默认为 `PUBLIC`；更新元数据或版本不会重置已有可见范围，可通过本章的可见范围接口调整。

### 12.1. 查询 Agent 概览

#### 接口描述

通过该接口，可查询 Agent 定义及其有限数量的版本摘要。

#### 起始版本

`3.3.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID，省略时使用默认命名空间。 |
| `agentName` | `string` | **是** | Agent 名称。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `AgentOverview` | Agent 定义及版本摘要分页结果。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agents?namespaceId=public&agentName=my-agent'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "agent": {"namespaceId": "public", "agentName": "my-agent"},
    "versionPage": {"totalCount": 0, "pageNumber": 1, "pagesAvailable": 0, "pageItems": []}
  }
}
```

### 12.2. 更新 Agent

#### 接口描述

通过该接口，可替换 Agent 定义中的所有可写字段。

#### 起始版本

`3.3.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `displayName` | `string` | 否 | Agent 展示名称。 |
| `description` | `string` | 否 | Agent 描述。 |
| `iconUrl` | `string` | 否 | Agent 图标 URL。 |
| `provider` | `string` | 否 | JSON 编码的 `AgentProvider`。 |
| `tags` | `string` | 否 | JSON 编码的字符串标签数组。 |
| `extensions` | `string` | 否 | JSON 编码的扩展属性对象。 |
| `status` | `string` | **是** | Agent 资源状态，仅支持 `enable` 或 `disable`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `AgentSummary` | 更新后的 Agent 定义摘要。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agents' -d 'namespaceId=public&agentName=my-agent&displayName=My Agent&status=enable'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"namespaceId":"public","agentName":"my-agent","displayName":"My Agent","status":"enable"}}
```

### 12.3. 删除 Agent

#### 接口描述

通过该接口，可删除 Agent 定义及其全部版本内容。

#### 起始版本

`3.3.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `null` | 删除成功时无业务数据。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/agents?namespaceId=public&agentName=my-agent'
```

* 返回示例

```json
{"code":0,"message":"success","data":null}
```

### 12.4. 创建 Agent 草稿

#### 接口描述

通过该接口，可创建 Agent 的初始草稿或后续草稿版本。请求必须且只能提供 `callInterfaces` 或 `basedOnVersion` 之一；首次创建 Agent 时不存在可复制的已有版本，因此必须直接提供非空 `callInterfaces`。仅首次创建时可通过同一请求初始化 Agent 元数据，后续草稿不接受这些元数据字段。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `version` | `string` | **是** | 新草稿版本号。 |
| `displayName` | `string` | 否 | Agent 展示名称。 |
| `description` | `string` | 否 | Agent 描述。 |
| `iconUrl` | `string` | 否 | Agent 图标 URL。 |
| `provider` | `string` | 否 | JSON 编码的 `AgentProvider`。 |
| `tags` | `string` | 否 | JSON 编码的字符串标签数组。 |
| `extensions` | `string` | 否 | JSON 编码的扩展属性对象。 |
| `callInterfaces` | `string` | 否 | JSON 编码的非空 `array<AgentCallInterface>`；与 `basedOnVersion` 二选一，首次创建 Agent 时必须提供。 |
| `author` | `string` | 否 | 草稿作者。 |
| `changeDescription` | `string` | 否 | 版本变更说明。 |
| `basedOnVersion` | `string` | 否 | 创建草稿所基于的已有精确版本；与 `callInterfaces` 二选一，首次创建 Agent 时不可使用。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `AgentVersionDetail` | 创建后的 Agent 草稿版本详情。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/draft' \
  -d 'namespaceId=public' \
  -d 'agentName=my-agent' \
  -d 'version=1.0.0' \
  -d 'displayName=My Agent' \
  -d 'author=nacos' \
  --data-urlencode 'callInterfaces=[{"protocol":"A2A","protocolVersion":"0.3.0","descriptorMediaType":"application/json","nativeDescriptor":{"protocolVersion":"0.3.0","name":"my-agent","description":"Customer support agent","url":"https://agent.example.com/a2a","version":"1.0.0","capabilities":{},"defaultInputModes":["text"],"defaultOutputModes":["text"],"skills":[]},"endpointSourceOrder":["DECLARED"],"endpointSets":[{"source":"DECLARED","endpoints":[{"uri":"https://agent.example.com/a2a","transport":"JSONRPC","priority":0,"weight":1.0}]}]}]'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"namespaceId":"public","agentName":"my-agent","version":"1.0.0","status":"draft","callInterfaces":[{"protocol":"A2A","protocolVersion":"0.3.0","descriptorMediaType":"application/json","nativeDescriptor":{"protocolVersion":"0.3.0","name":"my-agent","description":"Customer support agent","url":"https://agent.example.com/a2a","version":"1.0.0","capabilities":{},"defaultInputModes":["text"],"defaultOutputModes":["text"],"skills":[]},"endpointSourceOrder":["DECLARED"],"endpointSets":[{"source":"DECLARED","endpoints":[{"uri":"https://agent.example.com/a2a","transport":"JSONRPC","priority":0,"weight":1.0}]}]}],"author":"nacos"}}
```

### 12.5. 更新 Agent 草稿

#### 接口描述

通过该接口，可替换 Agent 草稿的调用接口及变更说明。

#### 起始版本

`3.3.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `version` | `string` | **是** | 待更新的草稿版本。 |
| `callInterfaces` | `string` | **是** | JSON 编码的 `array<AgentCallInterface>`。 |
| `changeDescription` | `string` | 否 | 版本变更说明。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `AgentVersionDetail` | 更新后的 Agent 草稿版本详情。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agents/draft' \
  -d 'namespaceId=public' \
  -d 'agentName=my-agent' \
  -d 'version=1.0.0' \
  -d 'changeDescription=update endpoints' \
  --data-urlencode 'callInterfaces=[{"protocol":"A2A","protocolVersion":"0.3.0","descriptorMediaType":"application/json","nativeDescriptor":{"protocolVersion":"0.3.0","name":"my-agent","description":"Customer support agent","url":"https://agent.example.com/a2a","version":"1.0.0","capabilities":{},"defaultInputModes":["text"],"defaultOutputModes":["text"],"skills":[]},"endpointSourceOrder":["DECLARED"],"endpointSets":[{"source":"DECLARED","endpoints":[{"uri":"https://agent.example.com/a2a","transport":"JSONRPC"}]}]}]'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"namespaceId":"public","agentName":"my-agent","version":"1.0.0","status":"draft","callInterfaces":[{"protocol":"A2A","protocolVersion":"0.3.0","descriptorMediaType":"application/json","nativeDescriptor":{"protocolVersion":"0.3.0","name":"my-agent","description":"Customer support agent","url":"https://agent.example.com/a2a","version":"1.0.0","capabilities":{},"defaultInputModes":["text"],"defaultOutputModes":["text"],"skills":[]},"endpointSourceOrder":["DECLARED"],"endpointSets":[{"source":"DECLARED","endpoints":[{"uri":"https://agent.example.com/a2a","transport":"JSONRPC"}]}]}],"changeDescription":"update endpoints"}}
```

### 12.6. 删除 Agent 草稿

#### 接口描述

通过该接口，可删除指定的当前 Agent 草稿。

#### 起始版本

`3.3.0`

#### 请求方式

`DELETE`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/draft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `version` | `string` | **是** | 待删除的草稿版本。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `null` | 删除成功时无业务数据。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/agents/draft?namespaceId=public&agentName=my-agent&version=1.0.0'
```

* 返回示例

```json
{"code":0,"message":"success","data":null}
```

### 12.7. 强制发布 Agent 版本

#### 接口描述

通过该接口，可绕过常规评审要求强制发布工作中的 Agent 版本。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/force-publish`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `version` | `string` | **是** | 待强制发布的版本。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `AgentVersionSummary` | 发布后的版本摘要，成功时状态为 `online`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/force-publish' -d 'namespaceId=public&agentName=my-agent&version=1.0.0'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"version":"1.0.0","status":"online","author":"nacos"}}
```

### 12.8. 更新 Agent 标签

#### 接口描述

通过该接口，可替换 Agent 自定义标签，并保留由服务管理的 latest 标签。

#### 起始版本

`3.3.0`

#### 请求方式

`PUT`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/labels`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `labels` | `string` | **是** | JSON 编码的 `map<string, string>`，键为自定义标签，值为精确版本号；不得写入保留标签 `latest`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `AgentSummary` | 更新标签后的 Agent 定义摘要。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agents/labels' -d 'namespaceId=public&agentName=my-agent&labels={"stable":"1.0.0"}'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"namespaceId":"public","agentName":"my-agent","status":"enable","versionInfo":{"labels":{"latest":"1.0.0","stable":"1.0.0"}}}}
```

### 12.9. 查询 Agent 列表

#### 接口描述

通过该接口，可筛选并分页查询 Agent 摘要。

#### 起始版本

`3.3.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/list`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | 否 | 按 Agent 名称筛选。 |
| `orderBy` | `string` | 否 | 排序字段；当前仅支持 `download_count`。 |
| `owner` | `string` | 否 | 按所有者筛选。 |
| `scope` | `string` | 否 | 按可见范围筛选，支持 `PUBLIC` 或 `PRIVATE`，不区分大小写。 |
| `bizTag` | `string` | 否 | 按业务标签模糊筛选。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `Page<AgentSummary>` | Agent 摘要分页结果，`pageItems` 类型为 `array<AgentSummary>`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agents/list?pageNo=1&pageSize=20&namespaceId=public&agentName=my-agent'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"totalCount":0,"pageNumber":1,"pagesAvailable":0,"pageItems":[]}}
```

### 12.10. 下线 Agent 版本

#### 接口描述

通过该接口，可下线指定 Agent 版本。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/offline`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `version` | `string` | **是** | 待下线的版本。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `AgentVersionSummary` | 下线后的版本摘要，状态为 `offline`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/offline' -d 'namespaceId=public&agentName=my-agent&version=1.0.0'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"version":"1.0.0","status":"offline","author":"nacos"}}
```

### 12.11. 上线 Agent 版本

#### 接口描述

通过该接口，可上线指定 Agent 版本。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/online`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `version` | `string` | **是** | 待上线的版本。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `AgentVersionSummary` | 上线后的版本摘要，状态为 `online`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/online' -d 'namespaceId=public&agentName=my-agent&version=1.0.0'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"version":"1.0.0","status":"online","author":"nacos"}}
```

### 12.12. 发布 Agent 版本

#### 接口描述

通过该接口，可发布已评审的 Agent 版本。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/publish`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `version` | `string` | **是** | 待发布的版本。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `AgentVersionSummary` | 发布后的版本摘要，状态为 `online`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/publish' -d 'namespaceId=public&agentName=my-agent&version=1.0.0'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"version":"1.0.0","status":"online","author":"nacos"}}
```

### 12.13. 重新编辑 Agent 版本

#### 接口描述

通过该接口，可将已评审的 Agent 版本重新转为草稿。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/redraft`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `version` | `string` | **是** | 待重新编辑的版本。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `AgentVersionSummary` | 转为草稿后的版本摘要，状态为 `draft`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/redraft' -d 'namespaceId=public&agentName=my-agent&version=1.0.0'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"version":"1.0.0","status":"draft","author":"nacos"}}
```

### 12.14. 查询 Agent 运行时端点

#### 接口描述

通过该接口，可查询 Agent 指定协议的运行时端点快照及 Naming 服务引用。

#### 起始版本

`3.3.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/runtime-endpoints`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `protocol` | `string` | **是** | 需要查询的 Agent 协议。 |
| `version` | `string` | 否 | 精确 Agent 版本过滤条件；省略时返回该协议下每个自然端点的有效条目及其全部版本绑定。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `ConsoleRuntimeEndpointView` | 运行时端点快照及 Naming 服务引用；没有实例时 `runtimeEndpointSnapshot.callInterface.endpointSets[].endpoints` 为空数组。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agents/runtime-endpoints?namespaceId=public&agentName=my-agent&protocol=A2A&version=1.0.0'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"runtimeEndpointSnapshot":{"namespaceId":"public","agentName":"my-agent","version":"1.0.0","callInterface":{"protocol":"A2A","endpointSets":[{"source":"RUNTIME","endpoints":[]}]}},"namingServiceRef":{"namespaceId":"public","groupName":"agent-endpoints","serviceName":"rad-my-agent-A2A"}}}
```

### 12.15. 提交 Agent 版本

#### 接口描述

通过该接口，可提交 Agent 草稿版本进入评审。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/submit`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `version` | `string` | **是** | 待提交评审的草稿版本。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `AgentVersionSummary` | 提交后的版本摘要，状态为 `reviewing`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/submit' -d 'namespaceId=public&agentName=my-agent&version=1.0.0'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"version":"1.0.0","status":"reviewing","author":"nacos"}}
```

### 12.16. 查询 Agent 版本

#### 接口描述

通过该接口，可查询指定 Agent 版本的完整定义。

#### 起始版本

`3.3.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/version`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `version` | `string` | **是** | 需要查询的 Agent 版本。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `AgentVersionDetail` | Agent 版本详情，包含完整的 `array<AgentCallInterface>`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agents/version?namespaceId=public&agentName=my-agent&version=1.0.0'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"namespaceId":"public","agentName":"my-agent","version":"1.0.0","status":"online","callInterfaces":[{"protocol":"A2A","protocolVersion":"0.3.0","descriptorMediaType":"application/json","nativeDescriptor":{"protocolVersion":"0.3.0","name":"my-agent","description":"Customer support agent","url":"https://agent.example.com/a2a","version":"1.0.0","capabilities":{},"defaultInputModes":["text"],"defaultOutputModes":["text"],"skills":[]},"endpointSourceOrder":["DECLARED"],"endpointSets":[{"source":"DECLARED","endpoints":[{"uri":"https://agent.example.com/a2a","transport":"JSONRPC"}]}]}],"author":"nacos","contentDigest":"sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"}}
```

### 12.17. 查询 Agent 版本列表

#### 接口描述

通过该接口，可分页查询指定 Agent 的版本摘要。

#### 起始版本

`3.3.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有对应`命名空间读取`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/versions`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|--------|------|------|----------|
| `pageNo` | `integer` | 否 | 页码，默认为 `1`，必须为正整数。 |
| `pageSize` | `integer` | 否 | 每页条数，默认为 `100`，必须为正整数。 |
| `namespaceId` | `string` | 否 | Agent 所属命名空间 ID。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `status` | `string` | 否 | 按版本状态筛选，可选 `draft`、`reviewing`、`reviewed`、`online`、`offline`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| `data` | `Page<AgentVersionSummary>` | Agent 版本摘要分页结果，`pageItems` 类型为 `array<AgentVersionSummary>`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agents/versions?pageNo=1&pageSize=20&namespaceId=public&agentName=my-agent&status=online'
```

* 返回示例

```json
{"code":0,"message":"success","data":{"totalCount":0,"pageNumber":1,"pagesAvailable":0,"pageItems":[]}}
```

### 12.18. 更新 Agent 可见范围

#### 接口描述

将 Agent 可见范围设置为 `PUBLIC` 或 `PRIVATE`，不改变版本、标签、所有者或运行端点。`PUBLIC` 不表示关闭接口鉴权。

#### 起始版本

`3.3.0`

#### 请求方式

`PUT`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有对应`命名空间写入`权限的用户身份。

#### 请求URL

`/v3/console/ai/agents/scope`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|------|------|----------|-------------|
| `namespaceId` | `string` | 否 | 命名空间 ID，默认为 `public`。 |
| `agentName` | `string` | **是** | Agent 名称。 |
| `scope` | `string` | **是** | 可见范围：`PUBLIC` 或 `PRIVATE`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|------|------|-------------|
| `data` | `string` | 成功时为 `ok`。 |

#### 示例

```bash
curl -sS -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agents/scope' \
  -d 'namespaceId=public' -d 'agentName=my-agent' -d 'scope=PRIVATE'
```

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

## 13. Agentic Resource Hub

Agentic Resource Hub 支持 Skill、MCP、Agent、Prompt、AgentSpec 的跨命名空间共享与导入，只有 Skill 支持直接克隆。本章详述 Skill；其余四类资源的 Console 固定管理路由、参数、返回值和读取方式见 [Hub 扩展接口参考](./resource-hub-api.md)。使用方式及开关配置见 [Agentic Resource Hub](../user/ai/resource-hub.md)。

仅分享、调整、撤销、下架、状态查询、导入及直接复制使用特殊管理路由；列表、详情、正文和 ZIP 下载通过 `namespaceId=__nacos_ai_hub__` 复用现有 Skill 路径。不增加跨类型 list Hub 接口或 Client Hub 专用读取接口；客户端传入所选命名空间复用 `/v3/client/ai/skills/search` 和 `/v3/client/ai/skills`，组合结果时分别请求两个命名空间。不传命名空间仍默认 `public`。

### 13.1. 共享 Skill

#### 接口描述

将源 Skill 的指定版本共享到 Hub。源 Skill 必须已启用、可见范围为 `PUBLIC`，且指定版本已上线。共享版本不会随 `latest` 标签自动变化。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有源 Skill 读取和写入权限的用户身份。

#### 请求URL

`/v3/console/ai/hub/skills/share`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|---|---|---|---|
| `sourceNamespaceId` | `string` | **是** | 源 Skill 所属命名空间 ID。 |
| `sourceName` | `string` | **是** | 源 Skill 名称。 |
| `sourceVersion` | `string` | **是** | 源 Skill 的已上线版本，不支持 `latest`。 |
| `expectedSourceResourceId` | `integer(int64)` | 否 | 预期的源资源 ID，必须为正整数，用于校验源资源身份。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|---|---|---|
| `data` | `HubShareResult` | 操作结果。 |
| `data.hubEntryId` | `string` | Hub 条目 ID。 |
| `data.displayName` | `string` | 展示名称。 |
| `data.sourceNamespaceId` | `string` | 源命名空间 ID。 |
| `data.sourceResourceId` | `string` | 源 Skill 资源 ID。 |
| `data.sourceName` | `string` | 源 Skill 名称。 |
| `data.sourceVersionId` | `string` | 源版本 ID。 |
| `data.sourceVersion` | `string` | 源版本号。 |
| `data.metaVersion` | `string` | 共享记录的元数据版本。 |
| `data.outcome` | `string` | 操作结果：`CREATED`、`ALREADY_SHARED` 或 `REACTIVATED`。 |
| `data.active` | `boolean` | 共享是否有效。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/hub/skills/share' \
  --data-urlencode 'sourceNamespaceId=public' \
  --data-urlencode 'sourceName=find-skills' \
  --data-urlencode 'sourceVersion=1.0.0'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "hubEntryId": "101",
    "displayName": "find-skills",
    "sourceNamespaceId": "public",
    "sourceResourceId": "42",
    "sourceName": "find-skills",
    "sourceVersionId": "73",
    "sourceVersion": "1.0.0",
    "metaVersion": "2",
    "outcome": "CREATED",
    "active": true
  }
}
```

### 13.2. 调整共享版本

#### 接口描述

调整现有 Hub 条目的共享版本。目标版本必须属于同一源 Skill，并满足共享条件。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有源 Skill 写入权限的用户身份。

#### 请求URL

`/v3/console/ai/hub/skills/adjust`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|---|---|---|---|
| `hubEntryId` | `integer(int64)` | **是** | Hub 条目 ID，必须为正整数。 |
| `expectedMetaVersion` | `integer(int64)` | **是** | 当前共享记录的元数据版本，必须为正整数。 |
| `targetVersion` | `string` | **是** | 调整后的已上线版本，不支持 `latest`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|---|---|---|
| `data` | `HubShareResult` | 字段与共享 Skill 接口相同。 |
| `data.outcome` | `string` | `ADJUSTED`、`UNCHANGED`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/hub/skills/adjust' \
  --data-urlencode 'hubEntryId=101' \
  --data-urlencode 'expectedMetaVersion=2' \
  --data-urlencode 'targetVersion=1.1.0'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "hubEntryId": "101",
    "displayName": "find-skills",
    "sourceNamespaceId": "public",
    "sourceResourceId": "42",
    "sourceName": "find-skills",
    "sourceVersionId": "74",
    "sourceVersion": "1.1.0",
    "metaVersion": "3",
    "outcome": "ADJUSTED",
    "active": true
  }
}
```

### 13.3. 取消共享

#### 接口描述

取消 Hub 共享，保留源 Skill。源 Skill 停用、转为私有或版本下线后仍可取消共享。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有源 Skill 写入权限的用户身份。

#### 请求URL

`/v3/console/ai/hub/skills/unshare`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|---|---|---|---|
| `hubEntryId` | `integer(int64)` | **是** | Hub 条目 ID，必须为正整数。 |
| `expectedMetaVersion` | `integer(int64)` | **是** | 当前共享记录的元数据版本，必须为正整数。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|---|---|---|
| `data` | `HubShareResult` | 字段与共享 Skill 接口相同。 |
| `data.outcome` | `string` | `UNSHARED`、`ALREADY_UNSHARED`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/hub/skills/unshare' \
  --data-urlencode 'hubEntryId=101' \
  --data-urlencode 'expectedMetaVersion=2'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "hubEntryId": "101",
    "displayName": "find-skills",
    "sourceNamespaceId": "public",
    "sourceResourceId": "42",
    "sourceName": "find-skills",
    "sourceVersionId": "73",
    "sourceVersion": "1.0.0",
    "metaVersion": "3",
    "outcome": "UNSHARED",
    "active": false
  }
}
```

### 13.4. 强制下架共享

#### 接口描述

由管理员强制下架 Hub 条目，并记录下架原因。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有控制台管理员权限的用户身份。

#### 请求URL

`/v3/console/ai/hub/skills/force-unshare`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|---|---|---|---|
| `hubEntryId` | `integer(int64)` | **是** | Hub 条目 ID，必须为正整数。 |
| `expectedMetaVersion` | `integer(int64)` | **是** | 当前共享记录的元数据版本，必须为正整数。 |
| `reason` | `string` | **是** | 下架原因，不能为空，最多 512 个字符。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|---|---|---|
| `data` | `HubShareResult` | 字段与共享 Skill 接口相同。 |
| `data.outcome` | `string` | `FORCE_UNSHARED`、`ALREADY_UNSHARED`。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/hub/skills/force-unshare' \
  --data-urlencode 'hubEntryId=101' \
  --data-urlencode 'expectedMetaVersion=2' \
  --data-urlencode 'reason=Withdraw this shared version'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "hubEntryId": "101",
    "displayName": "find-skills",
    "sourceNamespaceId": "public",
    "sourceResourceId": "42",
    "sourceName": "find-skills",
    "sourceVersionId": "73",
    "sourceVersion": "1.0.0",
    "metaVersion": "3",
    "outcome": "FORCE_UNSHARED",
    "active": false
  }
}
```

### 13.5. 查询源 Skill 共享状态

#### 接口描述

根据源命名空间和 Skill 名称查询共享状态，返回后续操作所需的条目 ID 和元数据版本。

#### 起始版本

`3.3.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有源 Skill 写入权限的用户身份。

#### 请求URL

`/v3/console/ai/hub/skills/source-share`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|---|---|---|---|
| `sourceNamespaceId` | `string` | **是** | 源 Skill 所属命名空间 ID。 |
| `sourceName` | `string` | **是** | 源 Skill 名称。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|---|---|---|
| `data` | `HubSkillShareState` | 共享状态；无共享记录时为 `null`。 |
| `data.hubEntryId` | `string` | Hub 条目 ID。 |
| `data.metaVersion` | `string` | 共享记录的元数据版本。 |
| `data.sharedVersion` | `string` | 当前共享版本。 |
| `data.active` | `boolean` | 共享是否有效。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" --get 'http://127.0.0.1:8080/v3/console/ai/hub/skills/source-share' \
  --data-urlencode 'sourceNamespaceId=public' \
  --data-urlencode 'sourceName=find-skills'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "hubEntryId": "101",
    "metaVersion": "2",
    "sharedVersion": "1.0.0",
    "active": true
  }
}
```

### 13.6. 查询共享治理状态

#### 接口描述

由管理员根据 Hub 条目 ID 查询共享状态。

#### 起始版本

`3.3.0`

#### 请求方式

`GET`

#### 鉴权状态

需要具有控制台管理员权限的用户身份。

#### 请求URL

`/v3/console/ai/hub/skills/governance-state`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|---|---|---|---|
| `hubEntryId` | `integer(int64)` | **是** | Hub 条目 ID，必须为正整数。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|---|---|---|
| `data` | `HubSkillShareState` | 操作结果。 |
| `data.hubEntryId` | `string` | Hub 条目 ID。 |
| `data.metaVersion` | `string` | 共享记录的元数据版本。 |
| `data.sharedVersion` | `string` | 当前共享版本。 |
| `data.active` | `boolean` | 共享是否有效。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" --get 'http://127.0.0.1:8080/v3/console/ai/hub/skills/governance-state' \
  --data-urlencode 'hubEntryId=101'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "hubEntryId": "101",
    "metaVersion": "2",
    "sharedVersion": "1.0.0",
    "active": true
  }
}
```

### 13.7. 通过 Skill 接口查询共享列表

通过保留命名空间复用现有 Skill 列表接口。不传命名空间仍查询 `public`，HTTP 接口不会自动合并两个空间。管理列表默认按共享更新时间降序；`orderBy=download_count` 按 Hub 独立下载量降序；相同值按 Hub 条目 ID 升序，先筛选排序再分页。Client 搜索仍按共享热度排序。

共享读取需通过 Hub 访问检查。只有所选鉴权插件明确开启匿名 AI 访问并允许此操作时，才可匿名读取；公开可见不代表绕过鉴权。

`GET /v3/console/ai/skills/list`

#### 请求参数

| 参数名 | 类型 | 必填 | 描述 |
|---|---|---|---|
| `namespaceId` | `string` | **是** | `__nacos_ai_hub__`。 |
| `skillName` | `string` | 否 | 展示名称筛选条件。 |
| `search` | `string` | 否 | `accurate` 按完整名称匹配，`blur` 按名称子串匹配。 |
| `owner` | `string` | 否 | 沿用拥有者筛选条件。 |
| `scope` | `string` | 否 | 共享条目均为 `PUBLIC`，`PRIVATE` 不返回共享条目。 |
| `bizTag` | `string` | 否 | 沿用单个业务标签子串筛选条件。 |
| `orderBy` | `string` | 否 | 省略时按共享更新时间；`download_count` 按 Hub 独立下载量。 |
| `pageNo` | `integer` | 否 | 正整数页码，默认 `1`。 |
| `pageSize` | `integer` | 否 | 沿用 `PageForm` 默认 `100`，共享列表范围 `1` 到 `100`。 |

#### 返回数据

返回模型仍为 `Result<Page<SkillSummary>>`，包含 `totalCount`、`pageNumber`、`pagesAvailable` 和 `pageItems`。共享项的 `namespaceId="__nacos_ai_hub__"`，`name` 为不透明的十进制 Hub ID，`hubEntryId` 按字符串序列化，`discoverySource="HUB"`。其余字段为 `displayName`、`sourceDisplayName`、固定共享版本 `version`、`owner`、`description`、JSON 数组字符串 `bizTags`、表示分享时间的 `updateTime` 及独立的共享 `downloadCount`；同时 `enable=true`、`scope="PUBLIC"`、`writable=false`。使用命名空间和不透明名称保留身份，不按展示名去重。列表不暴露原始源命名空间 ID。

#### 示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" --get 'http://127.0.0.1:8080/v3/console/ai/skills/list' \
  --data-urlencode 'namespaceId=__nacos_ai_hub__' \
  --data-urlencode 'skillName=find' --data-urlencode 'search=blur' \
  --data-urlencode 'bizTag=assistant' --data-urlencode 'pageNo=1' --data-urlencode 'pageSize=20'
```

### 13.8. 通过 Skill 接口查询共享详情

复用普通详情接口，将共享列表返回的 `name` 传入 `skillName`，不要传展示名或源资源名称。

`GET /v3/console/ai/skills?namespaceId=__nacos_ai_hub__&skillName=101`

返回 `Result<SkillMeta>`，包含上述共享摘要字段。`versions` 仅包含固定的共享版本：`version`、`status`、`author`、`commitMsg`、分享时间及共享条目该版本的 `downloadCount`。`labels` 将标签名映射到此固定版本。`sourceReadable` 表示是否另行具备源资源 READ 权限，仅在有该权限时返回 `sourceNamespaceId` 和 `sourceName`。发现来源使用 `discoverySource`，已有 `origin` 对象仍用于复制和导入溯源。

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "namespaceId": "__nacos_ai_hub__",
    "name": "101",
    "hubEntryId": "101",
    "discoverySource": "HUB",
    "displayName": "find-skills",
    "sourceDisplayName": "Team A",
    "owner": "nacos",
    "description": "Find available skills",
    "version": "1.0.0",
    "bizTags": "[\"assistant\"]",
    "updateTime": 1792022400000,
    "downloadCount": 10,
    "enable": true,
    "scope": "PUBLIC",
    "writable": false,
    "labels": {
      "latest": "1.0.0"
    },
    "versions": [
      {
        "version": "1.0.0",
        "status": "online",
        "author": "nacos",
        "commitMsg": "Initial version",
        "downloadCount": 3
      }
    ],
    "sourceReadable": false
  }
}
```

### 13.9. 通过 Skill 版本接口查询共享内容

使用共享详情返回的固定 `version`。显式传入不匹配版本会在读取正文前返回资源不存在，不回退到源资源的 latest 版本。不传 `version` 时解析当前固定的共享版本。

`GET /v3/console/ai/skills/version?namespaceId=__nacos_ai_hub__&skillName=101&version=1.0.0`

返回 `Result<Skill>`：`namespaceId` 为共享命名空间，`name` 为不透明条目 ID，`skillMd` 为固定版本的 `SKILL.md`，`resource` 将文件路径映射到普通 Skill 资源对象（`name`、`type`、`content`）。读取正文不增加下载量。

### 13.10. 通过 Skill 版本接口下载共享资源

`GET /v3/console/ai/skills/version/download?namespaceId=__nacos_ai_hub__&skillName=101&version=1.0.0`

沿用正文读取的不透明 ID 和固定版本。成功响应为原始 `application/zip` 字节，带有 `Content-Disposition`、`X-Nacos-Hub-Entry-Id` 和 `X-Nacos-Skill-Resolved-Version` 响应头，不使用 JSON `Result` 或 Base64 字段。ZIP 保留真实 Skill 目录名称，保存前应核对响应头中的 ID 和版本与选中详情一致。每次成功下载仅增加共享条目的总下载量和固定版本下载量，不复用或增加源命名空间下的计数。

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" --get 'http://127.0.0.1:8080/v3/console/ai/skills/version/download' \
  --data-urlencode 'namespaceId=__nacos_ai_hub__' \
  --data-urlencode 'skillName=101' --data-urlencode 'version=1.0.0' \
  -o find-skills-1.0.0.zip
```

### 13.11. 导入共享 Skill

#### 接口描述

将有效的 Hub 共享版本导入目标命名空间，创建独立的 Skill 草稿并保留来源信息。不能同时传入源命名空间、名称和版本参数。

如果失败后的清理未完成，再次使用该目标名称前请参见[重试说明](./resource-hub-api.md#51-导入或克隆失败后重试)。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需通过 Hub 访问检查，并具有目标命名空间写入权限的用户身份。

#### 请求URL

`/v3/console/ai/hub/skills/import`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|---|---|---|---|
| `hubEntryId` | `integer(int64)` | **是** | Hub 条目 ID，必须为正整数。 |
| `targetNamespaceId` | `string` | **是** | 目标命名空间 ID。 |
| `targetName` | `string` | **是** | 目标 Skill 名称，不能与目标命名空间中已有的 Skill 重名。 |
| `targetVersion` | `string` | 否 | 目标草稿版本，默认为 `0.0.1`，不支持 `latest`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|---|---|---|
| `data` | `HubSkillTransferResult` | 操作结果。 |
| `data.targetNamespaceId` | `string` | 目标命名空间 ID。 |
| `data.targetName` | `string` | 目标 Skill 名称。 |
| `data.draftVersion` | `string` | 新建的草稿版本。 |
| `data.status` | `string` | 版本状态，固定为 `draft`。 |
| `data.origin` | `string` | 来源类型：`HUB` 或 `DIRECT_COPY`。 |
| `data.targetResourceId` | `string` | 目标 Skill 资源 ID。 |
| `data.hubEntryId` | `string` | 导入来源的 Hub 条目 ID；直接复制时为空。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/hub/skills/import' \
  --data-urlencode 'hubEntryId=101' \
  --data-urlencode 'targetNamespaceId=team-b' \
  --data-urlencode 'targetName=find-skills-copy' \
  --data-urlencode 'targetVersion=0.0.1'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "targetNamespaceId": "team-b",
    "targetName": "find-skills-copy",
    "draftVersion": "0.0.1",
    "status": "draft",
    "origin": "HUB",
    "targetResourceId": "104",
    "hubEntryId": "101"
  }
}
```

### 13.12. 跨命名空间克隆 Skill

#### 接口描述

将指定源版本复制到目标命名空间，创建独立的 Skill 草稿并保留来源信息。源 Skill 必须已启用、指定版本已上线。此操作不受 Hub 开关影响，不能传入 `hubEntryId`。

如果失败后的清理未完成，再次使用该目标名称前请参见[重试说明](./resource-hub-api.md#51-导入或克隆失败后重试)。

#### 起始版本

`3.3.0`

#### 请求方式

`POST`

请求体类型：`application/x-www-form-urlencoded`。

#### 鉴权状态

需要具有源 Skill 读取权限和目标命名空间写入权限的用户身份，并通过源资源可见性检查。

#### 请求URL

`/v3/console/ai/hub/skills/clone`

#### 请求参数

| 参数名 | 类型 | 必填 | 参数描述 |
|---|---|---|---|
| `sourceNamespaceId` | `string` | **是** | 源 Skill 所属命名空间 ID。 |
| `sourceName` | `string` | **是** | 源 Skill 名称。 |
| `sourceVersion` | `string` | **是** | 源 Skill 的已上线版本，不支持 `latest`。 |
| `targetNamespaceId` | `string` | **是** | 目标命名空间 ID。 |
| `targetName` | `string` | **是** | 目标 Skill 名称，不能与目标命名空间中已有的 Skill 重名。 |
| `targetVersion` | `string` | 否 | 目标草稿版本，默认为 `0.0.1`，不支持 `latest`。 |

#### 返回数据

| 参数名 | 参数类型 | 描述 |
|---|---|---|
| `data` | `HubSkillTransferResult` | 操作结果。 |
| `data.targetNamespaceId` | `string` | 目标命名空间 ID。 |
| `data.targetName` | `string` | 目标 Skill 名称。 |
| `data.draftVersion` | `string` | 新建的草稿版本。 |
| `data.status` | `string` | 版本状态，固定为 `draft`。 |
| `data.origin` | `string` | 来源类型：`HUB` 或 `DIRECT_COPY`。 |
| `data.targetResourceId` | `string` | 目标 Skill 资源 ID。 |
| `data.hubEntryId` | `string` | 导入来源的 Hub 条目 ID；直接复制时为空。 |

#### 示例

* 请求示例

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/hub/skills/clone' \
  --data-urlencode 'sourceNamespaceId=public' \
  --data-urlencode 'sourceName=find-skills' \
  --data-urlencode 'sourceVersion=1.0.0' \
  --data-urlencode 'targetNamespaceId=team-b' \
  --data-urlencode 'targetName=find-skills-copy' \
  --data-urlencode 'targetVersion=0.0.1'
```

* 返回示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "targetNamespaceId": "team-b",
    "targetName": "find-skills-copy",
    "draftVersion": "0.0.1",
    "status": "draft",
    "origin": "DIRECT_COPY",
    "targetResourceId": "104",
    "hubEntryId": null
  }
}
```
