---
title: Console API
keywords: [ Nacos,Console API ]
description: The Nacos Console provides some APIs that you can use to retrieve data when custom-developing a UI for the Nacos Console.
sidebar:
  order: 13
---

# Console API

Nacos provides Console APIs for the built-in Nacos console and custom console UI implementations. These APIs expose the data and interactions needed by console pages.

If you want to disable the default Nacos console UI and use a custom UI, read [Console Manual](./console.md) first to confirm the console entry, port, and UI switch configurations.

## 0. Console API Notes

### 0.1. Scope

Console APIs are intended for the Nacos console and custom console UI. They serve page rendering, form submission, and console interaction flows.

| Good Fit | Not a Good Fit |
| --- | --- |
| Custom Nacos console UI. | Runtime access to configurations and services from business applications. |
| Integrating with page data and interaction flows already used by the default console. | Building release platforms, audit platforms, or operations automation scripts. |
| Providing server-side data for a custom UI after disabling the default console UI. | Replacing Admin API as a general management-plane integration. |

Business applications should use SDKs or [Client API](../user/open-api.md). Operations platforms, release platforms, and automation scripts should prefer [Admin API](./admin-api.md) or [Maintainer SDK](./maintainer-sdk.md).

### 0.2. Unified Path Format

Nacos Console APIs use a unified path format: `[/$nacos.console.contextPath]/v3/console/[module]/[subPath]...`.

- `$nacos.console.contextPath`: Root path of the console. The default value is empty, and it can be changed with the `nacos.console.contextPath` configuration item.
- `module`: Console module name, such as `server`, `cs`, `ns`, or `core`.
- `subPath`: Console subpath, such as `state`, `namespace`, or `config`. It may contain multiple path levels.

The Console APIs listed below use the default `$nacos.console.contextPath`. If the deployment changes `$nacos.console.contextPath`, update the request URL accordingly when calling the API.

The examples below also use the default Nacos Console port. If the deployment changes `$nacos.console.port`, update the request URL accordingly when calling the API.

### 0.3. Authentication

Console API authentication is enabled by default. Except for APIs marked as public below, callers must provide valid credentials and have permission for the operation.

With the default auth plugin, follow [Access Credentials](../user/auth.mdx) to log in and save the returned `accessToken` in the `NACOS_ACCESS_TOKEN` environment variable. Run the examples below in the same terminal. They use Bash (Git Bash or WSL on Windows) and send the token in the `accessToken` header. This header requirement applies to every protected API and is not repeated in each parameter table.

If authentication fails, check account credentials, token expiration, and resource permissions. Log in again and update the variable after expiration. Logging in to the console does not configure credentials for curl in a separate terminal.

For troubleshooting, provide the optional `Nacos-Request-Id` header. See [HTTP Request Correlation ID](../user/overview/api-overview.md#34-http-request-correlation-id) for the shared convention and example.

### 0.4. Swagger Documentation

Nacos 3.X Console APIs also provide Swagger-style documentation. You can view it at [Nacos Swagger Console API](/swagger/console/).

The type `map<string, any>` has string keys and accepts any JSON value: a string, number, boolean, object, array, or `null`. Maps with explicit value types, such as `map<string, string>`, retain those constraints.

## 1. Nacos Basic Console APIs

Basic Console APIs provide basic information about the Nacos cluster, such as cluster information and namespace information.

### 1.1. Get Cluster Status

#### Description

You can use this API to obtain basic status and switch information for the Nacos cluster, such as the version, startup mode, and whether authentication is enabled. This API does not return Nacos cluster node information.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

Public API. No identity information is required.

#### Request URL

`/v3/console/server/state`

#### Request Parameters

None

#### Response Data

Returns a JSON object of type `map<string, string>` directly, without a `Result` wrapper. Switches and numbers are also serialized as strings; `function_mode` can be `null` when unset.

| Name                           | Type      | Description                                                                        |
|-------------------------------|-----------|---------------------------------------------------------------------------|
| version                       | `string` | Version number of the Nacos cluster, for example `3.0.0`                                                     |
| startup_mode                  | `string` | Mode of the Nacos cluster, for example `standalone`, `cluster`                                       |
| server_port                   | `string` | Primary port of the Nacos cluster, for example `"8848"`. |
| function_mode                 | `string` | Function mode of the Nacos cluster, for example `config`, `naming`, or `all`. If it is `null`, it is equivalent to `all`                |
| datasource_platform           | `string` | Data source type of the Nacos cluster, for example `mysql` or `derby`. If it is empty, the default data source type is used                        |
| console_ui_enabled            | `string` | Whether the Nacos console UI is enabled: `"true"` or `"false"`. |
| auth_enabled                  | `string` | Whether Nacos authentication is enabled: `"true"` or `"false"`. |
| ai_hub_enabled                | `string` | Whether Nacos Hub is enabled: `"true"` or `"false"`. |
| auth_admin_request            | `string` | Whether Nacos needs to initialize the `nacos` admin user: `"true"` or `"false"`. |
| auth_system_type              | `string` | Authentication plugin type of Nacos, for example `nacos`. If it is empty, the default authentication system type is used                                |
| login_page_enabled            | `string` | Whether the Nacos console login page is enabled: `"true"` or `"false"`. |
| plugin_datasource_log_enabled | `string` | Whether Nacos enables Debug logs for data source access: `"true"` or `"false"`. |
| config_retention_days         | `string` | Configuration history retention days of the Nacos cluster. |
| isManageCapacity              | `string` | Whether Nacos enables configuration capacity limit management. The default is `"true"`. When enabled, it only counts current configuration usage and does not reject requests after the limit is exceeded. |
| isCapacityLimitCheck          | `string` | Whether Nacos enables configuration capacity limit checking. The default is `"false"`. When enabled, configuration change requests are rejected if the configuration capacity exceeds the limit. |
| defaultMaxSize                | `string` | Configuration file size limit of the Nacos cluster, in bytes. The default is `"102400"`, which is 100 KB. |
| defaultGroupQuota             | `string` | Configuration file count quota under a single group (`GroupName`) in the Nacos cluster. The default is `"200"`. |
| defaultClusterQuota           | `string` | Cluster-wide configuration file count quota of the Nacos cluster. The default is `"100000"`. |
| isHealthCheck                 | `string` | Whether Nacos enables health checks in the naming module. The default is `"true"`. When enabled, Nacos actively removes abnormal service instances registered with Nacos. |
| ~~maxContent~~                | `string` | Deprecated. Use `defaultMaxSize`. |
| ~~defaultMaxAggrSize~~        | `string` | Not actually used. Deprecated. |
| ~~defaultMaxAggrCount~~       | `string` | Not actually used. Deprecated. |

#### Examples

* Request example

```shell
curl -X GET 'http://127.0.0.1:8080/v3/console/server/state'
```

* Response example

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

### 1.2. Get Console Announcement

#### Description

You can use this API to obtain the announcement that the Nacos console wants to display in the browser. The default Nacos console UI calls this API when authentication is not enabled, and the API returns a reminder that authentication is disabled for the cluster.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

Public API. No identity information is required.

#### Request URL

`/v3/console/server/announcement`

#### Request Parameters

| Name        | Type       | Required | Description                                        |
|------------|----------|----|---------------------------------------------|
| `language` | `string` | No  | Language i18n value for the request. The default is `zh-CN`; currently only `zh-CN` and `en-US` are supported. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description      |
|--------|----------|---------|
| `data` | `string` | Console announcement content |

#### Examples

* Request example

```shell
curl -X GET 'http://127.0.0.1:8080/v3/console/server/announcement?language=zh-CN'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "Authentication is not enabled for the current cluster. See the <a href=\"https://nacos.io/en/docs/v2/guide/user/auth.html\">documentation</a> to enable authentication."
}
```

### 1.3. Get Console Guide Content

#### Description

You can use this API to obtain guide information for the Nacos console. The default Nacos console UI calls this API when the console UI is disabled to obtain guide information. For details, see [Console Manual](./console.md).

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

Public API. No identity information is required.

#### Request URL

`/v3/console/server/guide`

#### Request Parameters

None

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description      |
|--------|----------|---------|
| `data` | `string` | Console guide content |

#### Examples

* Request example

```shell
curl -X GET 'http://127.0.0.1:8080/v3/console/server/guide'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "The Nacos open-source console is disabled on the current node. Set `nacos.console.ui.enabled=true` in `application.properties` to enable it. For details, see the console documentation."
}
```

### 1.4. Get Nacos Console Liveness Status

#### Description

You can use this API to obtain the liveness status of the Nacos console, that is, whether the Nacos console can normally accept and respond to requests.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

Public API. No identity information is required.

#### Request URL

`/v3/console/health/liveness`

#### Request Parameters

None

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description      |
|--------|----------|---------|
| `data` | `string` | Fixed as `ok` |

#### Examples

* Request example

```shell
curl -X GET 'http://127.0.0.1:8080/v3/console/health/liveness'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 1.5. Get Nacos Console Readiness Status

#### Description

You can use this API to obtain whether the Nacos console is in a readable state, that is, whether the Nacos console can read data.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

Public API. No identity information is required.

#### Request URL

`/v3/console/health/readiness`

#### Request Parameters

None

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description                               |
|--------|----------|----------------------------------|
| `data` | `string` | Fixed as `ok` when the console is readable; otherwise, the value is the unreadable module or corresponding reason information. |

#### Examples

* Request example

```shell
curl -X GET 'http://127.0.0.1:8080/v3/console/health/readiness'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 1.6. Get Nacos Node Runtime Information

#### Description

You can use this API to obtain Nacos node runtime information, including node IP, node runtime status, and node metadata.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

Nacos administrator permission is required.

#### Request URL

`/v3/console/core/cluster/nodes`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `keyword` | `string` | No | Filter nodes by address, status, or related information. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name | Type | Description |
|-----|------|----|
| `data` | `array<NacosMember>` | Cluster nodes. |
| `data[].ip` | `string` | Node IP address. |
| `data[].port` | `integer` | Node primary port. |
| `data[].state` | `string` | Node state: `STARTING`, `UP`, `SUSPICIOUS`, `DOWN`, or `ISOLATION`. |
| `data[].address` | `string` | Node address. |
| `data[].extendInfo` | `map<string, any>` | Node extensions; values can be any JSON type, such as version strings, numeric ports, booleans, or nested objects. |
| `data[].abilities` | `ServerAbilities` | Capabilities supported by the node. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/core/cluster/nodes?keyword=127.0.0.1'
```

* Response example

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

### 1.7. Get Nacos Namespace List

#### Description

You can use this API to obtain the namespace list of the current Nacos cluster.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

Any valid authentication identity is required.

> Because namespace is the basic isolation concept in Nacos, most data query APIs must select a namespace before querying data. Therefore, any user with a valid identity should be able to access the namespace list.

#### Request URL

`/v3/console/core/namespace/list`

#### Request Parameters

None

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                 | Type      | Description                                           |
|---------------------|-----------|----------------------------------------------|
| `namespace`         | `string` | namespace ID                                       |
| `namespaceShowName` | `string` | namespace name                                       |
| `namespaceDesc`     | `string` | namespace description                                       |
| `configCount`       | `integer` | number of configurations in the namespace                                   |
| `quota`             | `integer` | configuration count quota of the namespace. It takes effect only after configuration quota is enabled. It is disabled by default and reserved only.    |
| `type`              | `integer` | namespace type. Reserved field. Currently, `0` indicates the default namespace, and `2` indicates a custom namespace. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/core/namespace/list'
```

* Response example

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

### 1.8. Get Namespace Details

#### Description

You can use this API to obtain the details of a specified namespace.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

Nacos administrator permission is required.

#### Request URL

`/v3/console/core/namespace`

#### Request Parameters

| Name           | Type       | Required | Description    |
|---------------|----------|----|---------|
| `namespaceId` | `string` | Yes  | namespace ID. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                 | Type      | Description                                           |
|---------------------|-----------|----------------------------------------------|
| `data` | `Namespace` | Namespace details. |
| `namespace`         | `string` | namespace ID                                       |
| `namespaceShowName` | `string` | namespace name                                       |
| `namespaceDesc`     | `string` | namespace description                                       |
| `configCount`       | `integer` | number of configurations in the namespace                                   |
| `quota`             | `integer` | configuration count quota of the namespace. It takes effect only after configuration quota is enabled. It is disabled by default and reserved only.    |
| `type`              | `integer` | namespace type. Reserved field. Currently, `0` indicates the default namespace, and `2` indicates a custom namespace. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/core/namespace?namespaceId=public'
```

* Response example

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

### 1.9. Create Namespace

#### Description

You can use this API to create a namespace.

#### Since

`3.0.0`

#### Request Method

`POST`

#### Authorization

Nacos administrator permission is required.

#### Request URL

`/v3/console/core/namespace`

#### Request Parameters

| Name                 | Type       | Required | Description                     |
|---------------------|----------|----|--------------------------|
| `customNamespaceId` | `string` | No  | Namespace ID. If it is not specified, a UUID is used to generate the ID. |
| `namespaceName`     | `string` | Yes  | namespace name.                  |
| `namespaceDesc`     | `string` | No  | namespace description.                  |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type      | Description          |
|--------|-----------|-------------|
| `data` | `boolean` | whether namespace creation succeeded. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/core/namespace' -d 'namespaceName=test&namespaceDesc=test'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 1.10. Update Namespace

#### Description

You can use this API to update namespace information. The namespace ID cannot be updated; only the name and description can be updated.

#### Since

`3.0.0`

#### Request Method

`PUT`

#### Authorization

Nacos administrator permission is required.

#### Request URL

`/v3/console/core/namespace`

#### Request Parameters

| Name             | Type       | Required | Description    |
|-----------------|----------|----|---------|
| `namespaceId`   | `string` | Yes  | namespace ID  |
| `namespaceName` | `string` | Yes  | namespace name. |
| `namespaceDesc` | `string` | No  | namespace description. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type      | Description          |
|--------|-----------|-------------|
| `data` | `boolean` | whether namespace update succeeded. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/core/namespace' -d 'namespaceId=test&namespaceName=test&namespaceDesc=test'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 1.11. Delete Namespace

#### Description

You can use this API to delete a namespace. The default `public` namespace cannot be deleted.

#### Since

`3.0.0`

#### Request Method

`DELETE`

#### Authorization

Nacos administrator permission is required.

#### Request URL

`/v3/console/core/namespace`

#### Request Parameters

| Name           | Type       | Required | Description    |
|---------------|----------|----|---------|
| `namespaceId` | `string` | Yes  | namespace ID. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type      | Description          |
|--------|-----------|-------------|
| `data` | `boolean` | whether namespace deletion succeeded. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/core/namespace?namespaceId=test'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 1.12. Check Whether a Namespace Exists

#### Description

You can use this API to check whether a namespace ID exists. The default console calls this API before creating a namespace to confirm whether the custom namespace ID already exists and avoid conflicts.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

Any valid authentication identity is required.

#### Request URL

`/v3/console/core/namespace/exist`

#### Request Parameters

| Name                 | Type       | Required | Description                          |
|---------------------|----------|----|-------------------------------|
| `customNamespaceId` | `string` | Yes  | Namespace ID. If an empty string is passed, a UUID is considered to need automatic generation. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type      | Description                             |
|--------|-----------|--------------------------------|
| `data` | `boolean` | Whether the namespace exists. The value is `true` if it exists; otherwise, it is `false`. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/core/namespace/exist?customNamespaceId=test'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": false
}
```

### 1.13. Get Plugin Details

#### Description

You can use this API to obtain details about a specified plugin by type and name.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/plugin`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `pluginType` | `string` | **Yes** | Plugin type, such as `auth`, `control`, or `datasource-dialect`. |
| `pluginName` | `string` | **Yes** | Plugin name, such as `nacos`; the full identity is `pluginType:pluginName`. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `PluginDetailVO` | Plugin details. |
| data.pluginId | `string` | plugin unique identifier. |
| data.pluginType | `string` | plugin type. |
| data.pluginName | `string` | plugin name. |
| data.enabled | `boolean` | whether it is currently enabled. |
| data.critical | `boolean` | whether it is a critical plugin (critical plugins cannot be disabled). |
| data.typeCritical | `boolean` | whether the plugin type is declared critical. |
| data.executionMode | `string` | `EXCLUSIVE`, `CHAIN`, `ROUTED`, or `BROADCAST`. |
| data.exclusive | `boolean` | whether the type uses exclusive selection. |
| data.configurable | `boolean` | whether dynamic configuration in the console is supported. |
| data.config | `map<string, string>` | Effective configuration with sensitive items masked. |
| data.configDefinitions | `array<ConfigItemDefinition>` | Configuration item definitions. |
| data.configValueMetas | `map<string, PluginConfigValueMeta>` | Effective source and override metadata indexed by configuration key. |

`ConfigItemDefinition` contains `key`, `name`, `description`, `defaultValue`, `type`, `required`, `enumValues: array<string>`, `aliases: array<string>`, `sensitive`, and `effectMode`. `PluginConfigValueMeta` contains `key`, `source`, and `overridden`. The allowed `type` values are `STRING`, `NUMBER`, `BOOLEAN`, and `ENUM`; `effectMode` is `RUNTIME` or `RESTART`; `source` is `DEFAULT`, `STATIC`, `RUNTIME_PERSISTED`, or `LOCAL_ONLY`.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/plugin?pluginType=auth&pluginName=nacos'
```

* Response example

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

### 1.14. Query Plugin Availability on Cluster Nodes

#### Description

You can use this API to obtain the availability of a specified plugin on each cluster node.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/plugin/availability`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `pluginType` | `string` | **Yes** | Plugin type, such as `auth`, `control`, or `datasource-dialect`. |
| `pluginName` | `string` | **Yes** | plugin name. |

#### Response Data

The returned `data` is a Map&lt;node address, availability&gt;. The key is the Nacos node address, such as `127.0.0.1:8848`, and the value indicates whether the plugin is available on that node.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/plugin/availability?pluginType=auth&pluginName=nacos'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "127.0.0.1:8848": true
  }
}
```

### 1.15. Update Plugin Configuration

#### Description

Replace the complete configuration map for the target runtime source. Only `RUNTIME` definitions can be submitted. `RESTART` items are read-only in Next Console, and adding, changing, or removing them is rejected. For a sensitive item returned as a masked marker, submitting the marker unchanged preserves the value already present in the target source.

#### Since

`3.2.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/plugin/config`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `pluginType` | `string` | **Yes** | plugin type. |
| `pluginName` | `string` | **Yes** | plugin name. |
| `config` | `string` | **Yes** | Complete JSON item map whose fields come from plugin definitions. |
| `localOnly` | `boolean` | No | `true` writes this node's `LOCAL_ONLY`; otherwise writes `RUNTIME_PERSISTED`. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result description. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/plugin/config' \
  -d 'pluginType=auth' \
  -d 'pluginName=ldap' \
  -d 'config={"connect-timeout":"6000"}' \
  -d 'localOnly=false'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "Plugin configuration updated successfully"
}
```

### 1.16. Get Plugin List

#### Description

You can use this API to obtain the plugin list. You can filter the list by plugin type.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/plugin/list`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `pluginType` | `string` | No | Plugin type. If not specified, plugins of all types are returned. |

#### Response Data

The returned `data` is an array including name, type, state, critical, executionMode, configurable, and related metadata.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/plugin/list?pluginType=auth'
```

* Response example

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

### 1.17. Enable or Disable a Plugin

#### Description

Update plugin state. Persisted cluster state overrides static initialization, and local state overrides persisted state. Illegal runtime changes to exclusive selection, PRE_CONTEXT implementations, or active critical providers are rejected.

#### Since

`3.2.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/plugin/status`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `pluginType` | `string` | **Yes** | plugin type. |
| `pluginName` | `string` | **Yes** | plugin name. |
| `enabled` | `boolean` | **Yes** | Whether it is enabled. `true` means enabled, and `false` means disabled. |
| `localOnly` | `boolean` | No | Whether to update only the plugin status on the local node. Defaults to `false`. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result description. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/plugin/status' \
  -d 'pluginType=auth' \
  -d 'pluginName=ldap' \
  -d 'enabled=true' \
  -d 'localOnly=false'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "Plugin status updated successfully"
}
```

## 2. Configuration Management

### 2.1. Get Configuration Details

#### Description

You can use this API to obtain the details of a specified configuration.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/cs/config`

#### Request Parameters

| Name           | Type       | Required | Description                |
|---------------|----------|----|---------------------|
| `dataId`      | `string` | Yes  | configuration ID.               |
| `groupName`   | `string` | Yes  | configuration group.               |
| `namespaceId` | `string` | No  | Namespace ID. The default is `public` |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                | Type     | Description                         |
|--------------------|----------|----------------------------|
| `data`             | `ConfigDetailInfo` | Configuration details. |
| `id`               | `string` | Configuration ID in the storage system, serialized as a string to preserve large integer precision. |
| `schema`           | `string` | Configuration schema content; empty when not set. |
| `dataId`           | `string` | configuration ID.                      |
| `groupName`        | `string` | configuration group.                      |
| `namespaceId`      | `string` | namespace ID.                    |
| `content`          | `string` | configuration content.                      |
| `desc`             | `string` | configuration description.                      |
| `md5`              | `string` | MD5 value of the configuration content.                 |
| `configTags`       | `string` | configuration tags.                     |
| `encryptedDataKey` | `string` | key used to encrypt configuration content. Exists when the configuration encryption plugin is used.     |
| `appName`          | `string` | application name to which the configuration belongs.                 |
| `type`             | `string` | configuration type.                      |
| `createTime`       | `integer` | configuration creation time.                    |
| `modifyTime`       | `integer` | configuration modification time.                    |
| `createUser`       | `string` | configuration creator.                     |
| `createIp`         | `string` | configuration creation IP.                    |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/cs/config?dataId=test&groupName=test'
```

* Response example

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

### 2.2. Publish Configuration

#### Description

You can use this API to create a new configuration or update an existing configuration.

#### Since

`3.0.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/cs/config`

#### Request Parameters

| Name           | Type       | Required | Description                     |
|---------------|----------|----|--------------------------|
| `dataId`      | `string` | Yes  | configuration ID.                    |
| `groupName`   | `string` | Yes  | configuration group.                    |
| `namespaceId` | `string` | No  | Namespace ID. The default is `public`      |
| `content`     | `string` | Yes  | configuration content.                    |
| `desc`        | `string` | No  | configuration description.                    |
| `changeMessage` | `string` | No | Optional message for this publish operation, up to 512 Unicode code points; separate from the configuration description. |
| `type`        | `string` | No  | Configuration type. The default is `text`.         |
| `configTags`  | `string` | No  | Configuration tags. Multiple tags are separated by English commas.      |
| `appName`     | `string` | No  | Application name to which the configuration belongs. It is mainly used to mark the application that uses the configuration. |
| `use` | `string` | No | Configuration usage scenario. |
| `effect` | `string` | No | Configuration effective scope. |
| `schema` | `string` | No | Schema associated with the configuration content. |
| `tag` | `string` | No | Configuration gray-release tag. |
| `srcUser` | `string` | No | Source user identifier for the publish operation. |
| `encryptedDataKey` | `string` | No | Data key for encrypted configuration content. |

- When the configuration already exists with the same `dataId` and `groupName`, calling this API again updates the configuration.
- When publishing a configuration, if the request `Header` contains `betaIps`, the configuration is marked as a BETA configuration. Before the BETA release is stopped or fully published, the console UI must handle it specially.

See [Publish Operation Messages](../user/config/publish-query-listen.md#publish-operation-messages) for blank handling, history semantics, and version availability.

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type      | Description        |
|--------|-----------|-----------|
| `data` | `boolean` | whether configuration creation succeeded. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/cs/config' -d 'dataId=test&groupName=test&namespaceId=public&content=test' --data-urlencode 'changeMessage=Update release settings'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 2.3. Delete Configuration

#### Description

You can use this API to delete a specified configuration.

#### Since

`3.0.0`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/cs/config`

#### Request Parameters

| Name           | Type       | Required | Description                 |
|---------------|----------|----|----------------------|
| `dataId`      | `string` | Yes  | configuration ID.                |
| `groupName`   | `string` | Yes  | configuration group.                |
| `namespaceId` | `string` | No  | Namespace ID. The default is `public`. |
| `tag` | `string` | No | Configuration gray-release tag. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type      | Description        |
|--------|-----------|-----------|
| `data` | `boolean` | whether configuration deletion succeeded. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/cs/config?dataId=test&groupName=test'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 2.4. Batch Delete Configurations

#### Description

You can use this API to batch delete specified configurations.

#### Since

`3.0.0`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/cs/config/batchDelete`

#### Request Parameters

| Name   | Type       | Required | Description                                  |
|-------|----------|----|---------------------------------------|
| `ids` | `array<integer>` | Yes  | Configuration storage ID list, not a `dataId` list. Separate multiple IDs with commas. |
| `namespaceId` | `string` | No | Namespace ID of the configurations. The default is `public`. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type      | Description        |
|--------|-----------|-----------|
| `data` | `boolean` | whether configuration deletion succeeded. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/cs/config/batchDelete?ids=838025461287096320,838025489170829312'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 2.5. Query Configuration List

#### Description

You can use this API to query the configuration list in a specified namespace.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/cs/config/list`

#### Request Parameters

| Name           | Type        | Required | Description                                                                            |
|---------------|-----------|----|---------------------------------------------------------------------------------|
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |
| `dataId`      | `string` | **Yes** | Configuration ID. When `search` is `blur`, you can use `*` for fuzzy search, such as `test*`. When the value is empty or missing, all configurations that match the `groupName` condition are queried. |
| `groupName`   | `string` | **Yes** | Configuration group. When `search` is `blur`, you can use `*` for fuzzy search, such as `test*`. When the value is empty or missing, all configurations that match the `dataId` condition are queried.    |
| `search`      | `string` | No  | Search mode: `blur` (fuzzy) or `accurate` (exact). |
| `namespaceId` | `string` | No  | Namespace ID. The default is `public`.                                                            |
| `appName`     | `string` | No  | Application name to which the configuration belongs. The default is empty. When specified, configurations belonging to this application are filtered; when empty, configurations for all applications are queried.                                     |
| `configTags`  | `string` | No  | Configuration tags separated by English commas. The default is empty. When specified, configurations with this tag are filtered; when empty, configurations for all tags are queried.                          |
| `type`        | `string` | No  | Configuration type. The default is empty. When specified, configurations of this type are filtered; when empty, configurations of all types are queried.                                          |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                          | Type     | Description                         |
|------------------------------|----------|----------------------------|
| `totalCount`                 | `integer` | total number of configurations that match the rule.                 |
| `pagesAvailable`             | `integer` | total number of available pages.                    |
| `pageNumber`                 | `integer` | current page number.                      |
| `data`                       | `Page<ConfigBasicInfo>` | Paginated configuration results. |
| `pageItems`                  | `array<ConfigBasicInfo>` | List of configurations that match the rule. |
| `pageItems`[i].`id`          | `string` | Configuration ID in the storage system, usually a string of the Long type. |
| `pageItems`[i].`dataId`      | `string` | configuration ID.                      |
| `pageItems`[i].`groupName`   | `string` | configuration group.                      |
| `pageItems`[i].`namespaceId` | `string` | namespace ID.                    |
| `pageItems`[i].`md5`         | `string` | MD5 value of the configuration content.                 |
| `pageItems`[i].`appName`     | `string` | application name to which the configuration belongs.                 |
| `pageItems`[i].`type`        | `string` | configuration type.                      |
| `pageItems`[i].`createTime`  | `integer` | configuration creation time.                    |
| `pageItems`[i].`modifyTime`  | `integer` | configuration modification time.                    |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/cs/config/list?dataId=&groupName=&appName=&configTags=&pageNo=1&pageSize=10&namespaceId=&type=&search=blur'
```

* Response example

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

### 2.6. Query Configurations by Content

:::note
This API has relatively low performance. Too many calls may cause stability issues, so use other APIs whenever possible.
:::

#### Description

You can use this API to query the list of configurations that match configuration content.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/cs/config/searchDetail`

#### Request Parameters

| Name           | Type        | Required | Description                                                                            |
|---------------|-----------|----|---------------------------------------------------------------------------------|
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |
| `search`      | `string` | No  | Search mode: `blur` (fuzzy) or `accurate` (exact). Defaults to `blur`. |
| `namespaceId` | `string` | No  | Namespace ID. The default is `public`.                                                            |
| `dataId`      | `string` | No  | Configuration ID. When `search` is `blur`, you can use `*` for fuzzy search, such as `test*`. When the value is empty or missing, all configurations that match the `groupName` condition are queried. |
| `groupName`   | `string` | No  | Configuration group. When `search` is `blur`, you can use `*` for fuzzy search, such as `test*`. When the value is empty or missing, all configurations that match the `dataId` condition are queried.    |
| `appName`     | `string` | No  | Application name to which the configuration belongs. The default is empty. When specified, configurations belonging to this application are filtered; when empty, configurations for all applications are queried.                                     |
| `configTags`  | `string` | No  | Configuration tags separated by English commas. The default is empty. When specified, configurations with this tag are filtered; when empty, configurations for all tags are queried.                          |
| `type`         | `string` | No  | Configuration type. The default is empty. When specified, configurations of this type are filtered; when empty, configurations of all types are queried.                                          |
| `configDetail` | `string` | Yes  | Configuration content search condition, used to filter by configuration content. Fuzzy matching is supported, such as `*11*`.                                         |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                          | Type     | Description                         |
|------------------------------|----------|----------------------------|
| `totalCount`                 | `integer` | total number of configurations that match the rule.                 |
| `pagesAvailable`             | `integer` | total number of available pages.                    |
| `pageNumber`                 | `integer` | current page number.                      |
| `data`                       | `Page<ConfigBasicInfo>` | Paginated configuration results. |
| `pageItems`                  | `array<ConfigBasicInfo>` | List of configurations that match the rule. |
| `pageItems`[i].`id`          | `string` | Configuration ID in the storage system, usually a string of the Long type. |
| `pageItems`[i].`dataId`      | `string` | configuration ID.                      |
| `pageItems`[i].`groupName`   | `string` | configuration group.                      |
| `pageItems`[i].`namespaceId` | `string` | namespace ID.                    |
| `pageItems`[i].`md5`         | `string` | MD5 value of the configuration content.                 |
| `pageItems`[i].`appName`     | `string` | application name to which the configuration belongs.                 |
| `pageItems`[i].`type`        | `string` | configuration type.                      |
| `pageItems`[i].`createTime`  | `integer` | configuration creation time.                    |
| `pageItems`[i].`modifyTime`  | `integer` | configuration modification time.                    |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/cs/config/searchDetail?dataId=&groupName=&appName=&configTags=&pageNo=1&pageSize=10&namespaceId=&type=&search=blur&configDetail=*11*'
```

* Response example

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

### 2.7. Query Configuration Listener List

#### Description

You can use this API to query the listener list of a specified configuration.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/cs/config/listener`

#### Request Parameters

| Name           | Type       | Required | Description                 |
|---------------|----------|----|----------------------|
| `dataId`      | `string` | Yes  | configuration ID.                |
| `groupName`   | `string` | Yes  | configuration group.                |
| `namespaceId` | `string` | No  | Namespace ID. The default is `public`. |
| `aggregation` | `boolean` | No  | Whether to query with aggregation.             |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name               | Type                  | Description                                    |
|-------------------|-----------------------|---------------------------------------|
| `data` | `ConfigListenerInfo` | Configuration subscription information. |
| `queryType`       | `string` | Subscriber query type. This API is `config`.                 |
| `listenersStatus` | `map<string, string>` | Subscriber list. The key is the subscriber IP, and the value is the MD5 value of the current configuration subscribed to by the subscriber. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/cs/config/listener?dataId=test&groupName=test'
```

* Response example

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

### 2.8. Query Configurations Subscribed by a Subscriber IP

#### Description

You can use this API to query which configurations are subscribed to by a specified subscriber IP.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/cs/config/listener/ip`

#### Request Parameters

| Name           | Type       | Required | Description                 |
|---------------|----------|----|----------------------|
| `ip`          | `string` | Yes  | subscriber IP.               |
| `all`         | `boolean` | No  | Whether to query all subscription data.         |
| `namespaceId` | `string` | No  | Namespace ID. The default is `public`. |
| `aggregation` | `boolean` | No  | Whether to query with aggregation.             |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name               | Type                  | Description                                                                            |
|-------------------|-----------------------|-------------------------------------------------------------------------------|
| `data` | `ConfigListenerInfo` | Configuration subscription information. |
| `queryType`       | `string` | Subscriber query type. This API is `ip`.                                                             |
| `listenersStatus` | `map<string, string>` | Subscriber list. The key is the subscribed configuration information in the format `dataId` + `groupName` + `namespaceId`, and the value is the MD5 value of the current configuration subscribed to by the subscriber. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/cs/config/listener/ip?ip=127.0.0.1'
```

* Response example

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

### 2.9. Export Configurations

#### Description

You can use this API to export selected or queried configurations as a ZIP file for backup or import into another Nacos cluster.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/cs/config/export2`

#### Request Parameters

| Name           | Type       | Required | Description                         |
|---------------|----------|----|------------------------------|
| `dataId`      | `string` | No  | Pattern of configuration IDs to export, for example `test*`. |
| `groupName`   | `string` | No  | Pattern of configuration groups to export, for example `test*`. |
| `ids`         | `array<integer>` | No  | Configuration storage ID list. Separate multiple IDs with commas.    |
| `namespaceId` | `string` | No  | Namespace ID. The default is `public`.         |
| `appName`     | `string` | No  | application name to which the configurations to export belong.              |

> It is recommended to use either `ids` or the `dataId` + `groupName` combination. Choose only one method and pass an empty string for the other type. Otherwise, the exported file may be empty.

#### Response Data

Successful export returns binary ZIP content (`string` with `format: binary`) as a downloadable attachment, without a `Result` JSON wrapper. When export fails, the response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format).

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET "http://127.0.0.1:8080/v3/console/cs/config/export2?dataId=&groupName=&ids=" --output ~/test.zip
```

* Response example

```shell
unzip ~/test.zip
> Archive:  /path/to/test.zip
>   inflating: DEFAULT_GROUP/111
>   inflating: DEFAULT_GROUP/qtc-user.yaml
>   inflating: .metadata.yml
```

### 2.10. Import Configurations

:::note
The import configuration API currently supports ZIP files exported by both older and newer versions. Later versions may remove support for importing and exporting configurations in the older format. It is recommended to use the new [Export Configurations](#29-export-configurations)
API to export configuration files.
:::

#### Description

You can use this API to import a ZIP file exported from Nacos into a specified Nacos namespace.

#### Since

`3.0.0`

#### Request Method

`POST`

Request body type: `multipart/form-data`. Both the request body and its `file` field are required.

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/cs/config/import`

#### Request Parameters

| Name           | Type                 | Required | Description                                                                                                               |
|---------------|--------------------|----|--------------------------------------------------------------------------------------------------------------------|
| `file`        | `file`    | **Yes**  | Import ZIP file supplied as a multipart form field.                                                                                                          |
| `namespaceId` | `string` | No  | Query parameter or multipart field for the target namespace ID. The default is `public`.                                                                                       |
| `policy`      | `string` | No  | Query parameter or multipart field. Valid conflict policies are `ABORT`, `SKIP`, and `OVERWRITE`; the default is `ABORT`. |
| `srcUser`    | `string` | No  | Query parameter or multipart field identifying the source user for the import operation.                                                                                                       |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name         | Type  | Description         |
|-------------|-------|------------|
| `succCount` | `integer` | number of configurations imported successfully. |
| `skipCount` | `integer` | number of configurations skipped during import. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -vX POST "http://127.0.0.1:8080/v3/console/cs/config/import?namespaceId=test&policy=ABORT&srcUser=console" -F "file=@/path/to/test.zip" -F "namespaceId=test" -F "policy=ABORT" -F "srcUser=console"
```

* Response example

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

### 2.11. Clone Configurations

#### Description

You can use this API to clone selected or queried configurations to another namespace.

#### Since

`3.0.0`

#### Request Method

`POST`

Request body type: `application/json`. The body is required and contains an array of configuration entries. Each entry uses `cfgId`, `dataId`, and `group`, unlike the Admin API clone entry fields.

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/cs/config/clone`

#### Request Parameters

| Name              | Type       | Required    | Description                                                                                                               |
|------------------|----------|-------|--------------------------------------------------------------------------------------------------------------------|
| `srcUser`        | `string` | No     | source user identifier for the clone operation.                                                                                                        |
| `namespaceId`    | `string` | No     | Source namespace ID. The default is `public`. |
| `targetNamespaceId` | `string` | **Yes** | target namespace ID.                                                                                                           |
| `policy`         | `string` | No     | Clone policy used when configurations have the same `dataId` and `groupName` and conflict. Valid values are `ABORT` (abort cloning), `SKIP` (skip conflicting configurations), and `OVERWRITE` (overwrite conflicting configurations). The default is `ABORT`. |
| `body[].cfgId` | `integer` | **Yes** | ID of the source configuration in each JSON request-body item; every effective item needs this value. |
| `body[].dataId` | `string` | No | Target `dataId` in the JSON request-body item; the source value is retained when omitted or blank. |
| `body[].group` | `string` | No | Target group in the JSON request-body item; the source value is retained when omitted or blank. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name         | Type  | Description         |
|-------------|-------|------------|
| `data` | `map<string, any>` | Clone result map; the fields below describe the counters currently returned. |
| `succCount` | `integer` | number of configurations cloned successfully. |
| `skipCount` | `integer` | number of configurations skipped during cloning. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -H "Content-Type: application/json" -X POST "http://127.0.0.1:8080/v3/console/cs/config/clone?namespaceId=public&targetNamespaceId=target&policy=ABORT" -d "[{\"cfgId\":838029534438625280,\"dataId\":\"111\",\"group\":\"DEFAULT_GROUP\"},{\"cfgId\":838033747294031872,\"dataId\":\"qtc-user.yaml\",\"group\":\"DEFAULT_GROUP\"}]"
```

* Response example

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

### 2.12. Stop Configuration BETA Release

:::note
Only after `betaIps` is set in the `Header` when [publishing a configuration](#22-publish-configuration), which changes the configuration to the BETA publishing state, can this API be called to stop the BETA publishing state.
:::

#### Description

You can use this API to stop a configuration from the BETA publishing state, that is, roll back the configuration BETA publishing state.

#### Since

`3.0.0`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/cs/config/beta`

#### Request Parameters

| Name           | Type       | Required | Description                      |
|---------------|----------|----|---------------------------|
| `dataId`      | `string` | Yes  | Configuration `dataId`.              |
| `groupName`   | `string` | Yes  | Configuration `groupName`.           |
| `namespaceId` | `string` | No  | Namespace ID to which the configuration belongs. The default is `public`. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name | Type | Description |
|-----|------|----|

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE "http://127.0.0.1:8080/v3/console/cs/config/beta?dataId=test&groupName=DEFAULT_GROUP"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 2.13. Query Configuration BETA Release Status

:::note
Only after `betaIps` is set in the `Header` when [publishing a configuration](#22-publish-configuration), which changes the configuration to the BETA publishing state, can this API be called to obtain configuration details.
:::

#### Description

You can use this API to query the BETA publishing status of a configuration.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/cs/config/beta`

#### Request Parameters

| Name           | Type       | Required | Description                      |
|---------------|----------|----|---------------------------|
| `dataId`      | `string` | Yes  | Configuration `dataId`.              |
| `groupName`   | `string` | Yes  | Configuration `groupName`.           |
| `namespaceId` | `string` | No  | Namespace ID to which the configuration belongs. The default is `public`. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                | Type     | Description                                  |
|--------------------|----------|-------------------------------------|
| `data`             | `ConfigGrayInfo` | Gray configuration details. |
| `id`               | `string` | Beta configuration storage ID, serialized as a string. |
| `content`          | `string` | Gray configuration content. |
| `schema`           | `string` | Configuration schema content; empty when not set. |
| `dataId`           | `string` | Configuration `dataId`.                          |
| `groupName`        | `string` | Configuration `groupName`.                       |
| `namespaceId`      | `string` | namespace to which the configuration belongs.                          |
| `desc`             | `string` | configuration description.                               |
| `md5`              | `string` | MD5 value of the configuration content.                          |
| `configTags`       | `string` | configuration tags.                              |
| `encryptedDataKey` | `string` | key used to encrypt configuration content. Exists when the configuration encryption plugin is used.              |
| `appName`          | `string` | application name to which the configuration belongs.                          |
| `type`             | `string` | configuration type.                               |
| `createTime`       | `integer` | configuration creation time.                             |
| `modifyTime`       | `integer` | configuration modification time.                             |
| `createUser`       | `string` | configuration creator.                              |
| `createIp`         | `string` | configuration creation IP.                             |
| `grayName`         | `string` | Gray release rule name. Fixed as `beta`.                |
| `grayRule`         | `string` | Gray release rule in JSON format. The `expr` field is the beta IP list. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" "http://127.0.0.1:8080/v3/console/cs/config/beta?dataId=111&groupName=DEFAULT_GROUP"
```

* Response example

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

### 2.14. Query Configuration Publishing History

#### Description

You can use this API to query the publishing history of a configuration.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/cs/history/list`

#### Request Parameters

| Name           | Type       | Required | Description                      |
|---------------|----------|----|---------------------------|
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |
| `dataId`      | `string` | Yes  | Configuration `dataId`.              |
| `groupName`   | `string` | Yes  | Configuration `groupName`.           |
| `namespaceId` | `string` | No  | Namespace ID to which the configuration belongs. The default is `public`. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                          | Type     | Description                                |
|------------------------------|----------|-----------------------------------|
| `totalCount`                 | `integer` | total number of history records.                          |
| `pageNumber`                 | `integer` | current page number, starts from `1`.                      |
| `pagesAvailable`             | `integer` | available pages.                             |
| `data`                       | `Page<ConfigHistoryBasicInfo>` | Paginated configuration history. |
| `pageItems`                  | `array<ConfigHistoryBasicInfo>` | History record list. |
| `pageItems`[i].`id`          | `string` | history record ID.                          |
| `pageItems`[i].`dataId`      | `string` | Configuration `dataId`.                        |
| `pageItems`[i].`groupName`   | `string` | Configuration `groupName`.                     |
| `pageItems`[i].`namespaceId` | `string` | namespace to which the configuration belongs.                        |
| `pageItems`[i].`appName`     | `string` | appName to which the configuration belongs.                     |
| `pageItems`[i].`opType`      | `string` | Operation type. `I` means insert, `U` means update, and `D` means delete.        |
| `pageItems`[i].`publishType` | `string` | Publish type. `formal` means normal publish, and `gray` means beta publish. |
| `pageItems`[i].`srcIp`       | `string` | source IP of the publish operation.                          |
| `pageItems`[i].`srcUser`     | `string` | Publishing user. This field exists only when authentication is enabled and the configuration is published after a user logs in.       |
| `pageItems`[i].`createTime`  | `integer` | configuration creation time.                           |
| `pageItems`[i].`modifyTime`  | `integer` | configuration modification time.                           |

See [Publish Operation Messages](../user/config/publish-query-listen.md#publish-operation-messages) for blank handling, history semantics, and version availability.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" "http://127.0.0.1:8080/v3/console/cs/history/list?pageNo=1&pageSize=10&dataId=111&groupName=DEFAULT_GROUP"
```

* Response example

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

### 2.15. Query a Configuration History Change Record

#### Description

You can use this API to query a specific history change record of a configuration.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/cs/history`

#### Request Parameters

| Name           | Type       | Required | Description                      |
|---------------|----------|----|---------------------------|
| `nid`         | `integer` | Yes  | history record ID.                  |
| `dataId`      | `string` | Yes  | Configuration `dataId`.
| `groupName`   | `string` | Yes  | Configuration `groupName`.             |
| `namespaceId` | `string` | No  | Namespace ID to which the configuration belongs. The default is `public`. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name           | Type         | Description                                                                          |
|---------------|--------------|-----------------------------------------------------------------------------|
| `data`        | `ConfigHistoryDetailInfo` | Configuration history details. |
| `id`          | `string` | History record ID, serialized as a string. |
| `schema`      | `string` | Configuration schema content for this historical version. |
| `dataId`      | `string` | Configuration `dataId`.                                                                  |
| `groupName`   | `string` | Configuration `groupName`.                                                               |
| `namespaceId` | `string` | namespace to which the configuration belongs.                                                                  |
| `content`     | `string` | Configuration content for this historical version. |
| `appName`     | `string` | appName to which the configuration belongs.                                                               |
| `opType`      | `string` | Operation type. `I` means insert, `U` means update, and `D` means delete.                                                  |
| `publishType` | `string` | Publish type. `formal` means normal publish, and `gray` means beta publish.                                           |
| `changeMessage` | `string` | Nullable message for the operation represented by the selected history record, not the operation that originally produced its content snapshot. |
| `srcIp`       | `string` | source IP of the publish operation.                                                                    |
| `srcUser`     | `string` | Publishing user. This field exists only when authentication is enabled and the configuration is published after a user logs in.                                                 |
| `createTime`  | `integer` | configuration creation time.                                                                     |
| `modifyTime`  | `integer` | configuration modification time.                                                                     |
| `grayName`    | `string` | Gray release rule name. Fixed as `beta`.                                                        |
| `extInfo`     | `string` | JSON-encoded extended information string. It currently includes `src_user`, `type`, and `c_desc`. If `publishType` is `gray`, it also includes `grayRule`. |

See [Publish Operation Messages](../user/config/publish-query-listen.md#publish-operation-messages) for blank handling, history semantics, and version availability.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" "http://127.0.0.1:8080/v3/console/cs/history?dataId=111&groupName=DEFAULT_GROUP&nid=7"
```

* Response example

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

### 2.16. Query Previous Change History Before the Latest Configuration State

#### Description

You can use this API to query the previous change history before the latest state of a configuration.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/cs/history/previous`

#### Request Parameters

| Name           | Type       | Required | Description                      |
|---------------|----------|----|---------------------------|
| `id`          | `integer` | Yes  | configuration storage ID.                  |
| `dataId`      | `string` | Yes  | Configuration `dataId`.                |
| `groupName`   | `string` | Yes  | Configuration `groupName`.             |
| `namespaceId` | `string` | No  | Namespace ID to which the configuration belongs. The default is `public`. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name           | Type         | Description                                                                          |
|---------------|--------------|-----------------------------------------------------------------------------|
| `data`        | `ConfigHistoryDetailInfo` | Configuration history details. |
| `id`          | `string` | History record ID, serialized as a string. |
| `schema`      | `string` | Configuration schema content for this historical version. |
| `dataId`      | `string` | Configuration `dataId`.                                                                  |
| `groupName`   | `string` | Configuration `groupName`.                                                               |
| `namespaceId` | `string` | namespace to which the configuration belongs.                                                                  |
| `content`     | `string` | Configuration content for this historical version. |
| `appName`     | `string` | appName to which the configuration belongs.                                                               |
| `opType`      | `string` | Operation type. `I` means insert, `U` means update, and `D` means delete.                                                  |
| `publishType` | `string` | Publish type. `formal` means normal publish, and `gray` means beta publish.                                           |
| `changeMessage` | `string` | Nullable message for the operation represented by the selected history record, not the operation that originally produced its content snapshot. |
| `srcIp`       | `string` | source IP of the publish operation.                                                                    |
| `srcUser`     | `string` | Publishing user. This field exists only when authentication is enabled and the configuration is published after a user logs in.                                                 |
| `createTime`  | `integer` | configuration creation time.                                                                     |
| `modifyTime`  | `integer` | configuration modification time.                                                                     |
| `grayName`    | `string` | Gray release rule name. Fixed as `beta`.                                                        |
| `extInfo`     | `string` | JSON-encoded extended information string. It currently includes `src_user`, `type`, and `c_desc`. If `publishType` is `gray`, it also includes `grayRule`. |

See [Publish Operation Messages](../user/config/publish-query-listen.md#publish-operation-messages) for blank handling, history semantics, and version availability.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" "http://127.0.0.1:8080/v3/console/cs/history/previous?id=838029534438625280&dataId=111&groupName=DEFAULT_GROUP"
```

* Response example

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

### 2.17. Query Configuration List in a Namespace

#### Description

You can use this API to query the configuration list in a namespace. It returns only `dataId` and `groupName` for the drop-down selection in the configuration history UI.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/cs/history/configs`

#### Request Parameters

| Name           | Type       | Required | Description                      |
|---------------|----------|----|---------------------------|
| `namespaceId` | `string` | **Yes** | Namespace ID to which the configuration belongs. The default is `public`. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name         | Type     | Description            |
|-------------|----------|---------------|
| `dataId`    | `string` | Configuration `dataId`.    |
| `groupName` | `string` | Configuration `groupName`. |

> All other fields are unused.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" "http://127.0.0.1:8080/v3/console/cs/history/configs?namespaceId=public"
```

* Response example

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

## 3. Service Management

### 3.1. Create Service

#### Description

You can use this API to create an empty service.

#### Since

`3.0.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ns/service`

#### Request Parameters

| Name                | Type                    | Required | Description                                                   |
|--------------------|-----------------------|----|--------------------------------------------------------|
| `serviceName`      | `string` | Yes  | service name.                                                   |
| `groupName`        | `string` | No  | Group name to which the service belongs. The default is `DEFAULT_GROUP`.                    |
| `namespaceId`      | `string` | No  | Namespace ID to which the service belongs. The default is `public`.                              |
| `protectThreshold` | `number` | No  | Service protection threshold. The default is `0.0`.                                     |
| `selector`         | `string` | No  | Service selector. The default is `{"type":"none"}`, which means no selector. Routing by label is also supported. |
| `metadata`         | `string` | No  | Service metadata. The default is `{}`.                                       |
| `ephemeral`        | `boolean` | No  | Whether the service is ephemeral. The default is `false`, meaning a persistent service.                              |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description             |
|--------|----------|----------------|
| `data` | `string` | Fixed as `ok` when creation succeeds. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST "http://127.0.0.1:8080/v3/console/ns/service" -d "serviceName=test&groupName=DEFAULT_GROUP&namespaceId=public"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 3.2. Delete Service

:::note
This API deletes a service, not service instances (service providers). If the service still has instances, it cannot be deleted.
:::

#### Description

You can use this API to delete a service.

#### Since

`3.0.0`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ns/service`

#### Request Parameters

| Name           | Type       | Required | Description                                |
|---------------|----------|----|-------------------------------------|
| `serviceName` | `string` | Yes  | service name.                                |
| `groupName`   | `string` | No  | Group name to which the service belongs. The default is `DEFAULT_GROUP`. |
| `namespaceId` | `string` | No  | Namespace ID to which the service belongs. The default is `public`.           |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description             |
|--------|----------|----------------|
| `data` | `string` | Fixed as `ok` when deletion succeeds. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE "http://127.0.0.1:8080/v3/console/ns/service?serviceName=test&groupName=DEFAULT_GROUP&namespaceId=public"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 3.3. Update Service Metadata

#### Description

You can use this API to update service metadata. Only service metadata, such as `metadata` and `selector`,
can be updated. The service `serviceName`, `groupName`, and `namespaceId` cannot be updated.

#### Since

`3.0.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ns/service`

#### Request Parameters

| Name                | Type                    | Required | Description                                                   |
|--------------------|-----------------------|----|--------------------------------------------------------|
| `serviceName`      | `string` | Yes  | service name.                                                   |
| `groupName`        | `string` | No  | Group name to which the service belongs. The default is `DEFAULT_GROUP`.                    |
| `namespaceId`      | `string` | No  | Namespace ID to which the service belongs. The default is `public`.                              |
| `protectThreshold` | `number` | No  | Service protection threshold. The default is `0.0`.                                     |
| `ephemeral`        | `boolean` | No  | Whether it is an ephemeral instance, such as `true` or `false`.                                  |
| `selector`         | `string` | No  | Service selector. The default is `{"type":"none"}`, which means no selector. Routing by label is also supported. |
| `metadata`         | `string` | No  | Service metadata. The default is `{}`.                                       |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description             |
|--------|----------|----------------|
| `data` | `string` | Fixed as `ok` when update succeeds. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT "http://127.0.0.1:8080/v3/console/ns/service" -d "serviceName=test&groupName=DEFAULT_GROUP&namespaceId=public&protectThreshold=0"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 3.4. Get Supported Service Selector Type List

#### Description

You can use this API to obtain the list of supported service selector types. The console UI uses it to render the selector type drop-down when creating or updating services.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

Any valid authentication identity is required.

#### Request URL

`/v3/console/ns/service/selector/types`

#### Request Parameters

None

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name     | Type     | Description                  |
|---------|----------|---------------------|
| `label` | `string` | Filter routing selection by label expression. |
| `none`  | `string` | No selector.               |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET "http://127.0.0.1:8080/v3/console/ns/service/selector/types"
```

* Response example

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

### 3.5. Query Service List

#### Description

You can use this API to query the service list in a specified namespace.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ns/service/list`

#### Request Parameters

| Name                  | Type        | Required | Description                              |
|----------------------|-----------|----|-----------------------------------|
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |
| `serviceNameParam`   | `string` | No  | Service name pattern. Queries all services when empty.            |
| `groupNameParam`     | `string` | No  | Group name pattern of the service. Queries all services when empty. |
| `namespaceId`        | `string` | No  | namespace ID to which the service belongs.                      |
| `ignoreEmptyService` | `boolean` | No  | Whether to return only services with instances. Defaults to `false`, meaning empty services are included. |
| `withInstances`      | `boolean` | No  | Whether to return service instance details. Defaults to `false`. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                                   | Type     | Description           |
|---------------------------------------|----------|--------------|
| `totalCount`                          | `integer` | total number of services that match the condition.  |
| `pageNumber`                          | `integer` | current page number, starts from `1`. |
| `pagesAvailable`                      | `integer` | available pages.        |
| `pageItems`                           | `array`   | service list.        |
| `pageItems`[i].`name`                 | `string` | service name.         |
| `pageItems`[i].`groupName`            | `string` | group name of the service.      |
| `pageItems`[i].`clusterCount`         | `string` | number of clusters under the service.    |
| `pageItems`[i].`ipCount`              | `string` | number of instances under the service.    |
| `pageItems`[i].`healthyInstanceCount` | `string` | number of healthy instances under the service.  |
| `pageItems`[i].`triggerFlag`          | `string` | whether service protection is triggered.  |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET "http://127.0.0.1:8080/v3/console/ns/service/list?pageNo=1&pageSize=10&namespaceId=public"
```

* Response example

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

### 3.6. Query Service Subscriber List

#### Description

You can use this API to query the subscriber list of a specified service.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ns/service/subscribers`

#### Request Parameters

| Name           | Type        | Required | Description                                |
|---------------|-----------|----|-------------------------------------|
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |
| `serviceName`  | `string` | Yes  | service name.                                |
| `groupName`    | `string` | No  | Group name to which the service belongs. The default is `DEFAULT_GROUP`. |
| `namespaceId`  | `string` | No  | Namespace ID to which the service belongs. The default is `public`.           |
| `aggregation`  | `boolean` | No  | Whether to aggregate the query. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                          | Type      | Description                   |
|------------------------------|-----------|----------------------|
| `totalCount`                 | `integer` | total number of services that match the condition.          |
| `pageNumber`                 | `integer` | current page number, starts from `1`.         |
| `pagesAvailable`             | `integer` | available pages.                |
| `pageItems`                  | `array`    | service list.                |
| `pageItems`[i].`ip`          | `string` | subscriber IP.               |
| `pageItems`[i].`port`        | `integer` | subscriber port.               |
| `pageItems`[i].`address`     | `string` | Subscriber address, usually `ip:port`. |
| `pageItems`[i].`agent`       | `string` | subscriber client version.            |
| `pageItems`[i].`appName`     | `string` | application to which the subscriber belongs.             |
| `pageItems`[i].`namespaceId` | `string` | namespace to which the subscriber belongs.           |
| `pageItems`[i].`groupName`   | `string` | subscribed group name.              |
| `pageItems`[i].`serviceName` | `string` | subscribed service name.              |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET "http://127.0.0.1:8080/v3/console/ns/service/subscribers?pageNo=1&pageSize=10&serviceName=test&groupName=DEFAULT_GROUP"
```

* Response example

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

### 3.7. Query Service Details

#### Description

You can use this API to query the details of a specified service.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ns/service`

#### Request Parameters

| Name           | Type       | Required | Description                                |
|---------------|----------|----|-------------------------------------|
| `serviceName` | `string` | Yes  | service name.                                |
| `groupName`   | `string` | No  | Group name to which the service belongs. The default is `DEFAULT_GROUP`. |
| `namespaceId` | `string` | No  | Namespace ID to which the service belongs. The default is `public`.           |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                                                 | Type         | Description                                   |
|-----------------------------------------------------|--------------|--------------------------------------|
| `data` | `ServiceDetailInfo` | Service details. |
| `namespaceId`                                       | `string` | namespace ID to which the service belongs.                    |
| `groupName`                                         | `string` | groupName to which the service belongs.                      |
| `serviceName`                                       | `string` | service name.                                 |
| `ephemeral`                                         | `boolean` | Service persistence attribute. `true` means an ephemeral service, and `false` means a persistent service.  |
| `protectThreshold`                                  | `number` | service protection threshold.                              |
| `selector`                                          | `Selector` | service selector.                               |
| `metadata`                                          | `map<string, string>` | service metadata.                               |
| `clusterMap`                                        | `map<string, ClusterInfo>` | Service cluster list. The key is the cluster name, and the value is the cluster details. |
| `clusterMap`.$ClusterName.`clusterName`             | `string` | cluster name.                                 |
| `clusterMap`.$ClusterName.`healthChecker`           | `AbstractHealthChecker` | health checker.                               |
| `clusterMap`.$ClusterName.`healthyCheckPort`        | `integer` | health check port.                              |
| `clusterMap`.$ClusterName.`useInstancePortForCheck` | `boolean` | Whether to use the registered instance `IP:Port` for health checks.          |
| `clusterMap`.$ClusterName.`metadata`                | `map<string, string>` | cluster metadata.                               |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET "http://127.0.0.1:8080/v3/console/ns/service?serviceName=test"
```

* Response example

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

### 3.8. Update Service Cluster Metadata

#### Description

You can use this API to update metadata for a specified service cluster.

#### Since

`3.0.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ns/service/cluster`

#### Request Parameters

| Name                     | Type                    | Required | Description                                |
|-------------------------|-----------------------|----|-------------------------------------|
| `clusterName`           | `string` | Yes  | cluster name.                                |
| `serviceName`           | `string` | Yes  | service name.                                |
| `checkPort`             | `integer` | Yes  | Health check port. |
| `useInstancePort4Check` | `boolean` | Yes  | Whether to use the registered instance `IP:Port` for health checks. |
| `healthChecker`         | `string` | Yes  | health checker.                              |
| `groupName`             | `string` | No  | Group name to which the service belongs. The default is `DEFAULT_GROUP`. |
| `namespaceId`           | `string` | No  | Namespace ID to which the service belongs. The default is `public`.           |
| `metadata`              | `string` | No  | service metadata.                              |

> The `healthChecker` parameter is a JSON string for the health checker. Three health checkers are currently supported:
> 1. `None`: no health check, `{"type":"NONE"}`
> 2. `TCP`: TCP port check, `{"type":"TCP"}`
> 3. `HTTP`: HTTP port check, `{"type":"HTTP","path":"/liveness","headers":"health"}`. `path` is the HTTP URI, and `headers`
     are HTTP request headers.

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description             |
|--------|----------|----------------|
| `data` | `string` | Fixed as `ok` when update succeeds. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT "http://127.0.0.1:8080/v3/console/ns/service/cluster" -d "serviceName=test&clusterName=DEFAULT&checkPort=80&useInstancePort4Check=true&healthChecker={\"type\":\"none\"}"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 3.9. Query Service Instance List

#### Description

You can use this API to query the instance list of a specified service.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ns/instance/list`

#### Request Parameters

| Name           | Type        | Required | Description                                |
|---------------|-----------|----|-------------------------------------|
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |
| `serviceName` | `string` | Yes  | service name.                                |
| `groupName`   | `string` | No  | Group name to which the service belongs. The default is `DEFAULT_GROUP`. |
| `namespaceId`  | `string` | No  | Namespace ID to which the service belongs. The default is `public`.           |
| `clusterName`  | `string` | No  | Cluster name. If not specified, instances in all clusters are queried.                      |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                          | Type                  | Description                                    |
|------------------------------|-----------------------|---------------------------------------|
| `totalCount`                 | `integer` | total number of instances that match the condition.                           |
| `pageNumber`                 | `integer` | current page number, starts from `1`.                          |
| `pagesAvailable`             | `integer` | available pages.                                 |
| `pageItems`                  | `array`                | instance list.                                 |
| `pageItems`[i].`instanceId`  | `string` | instance ID.                                 |
| `pageItems`[i].`ip`          | `string` | instance IP.                                 |
| `pageItems`[i].`port`        | `integer` | instance port.                                 |
| `pageItems`[i].`weight`      | `number` | instance weight.                                 |
| `pageItems`[i].`healthy`     | `boolean` | whether the instance is healthy.                               |
| `pageItems`[i].`enabled`     | `boolean` | whether the instance is online.                              |
| `pageItems`[i].`ephemeral`   | `boolean` | whether the instance is ephemeral.                               |
| `pageItems`[i].`clusterName` | `string` | cluster to which the instance belongs.                               |
| `pageItems`[i].`serviceName` | `string` | Service to which the instance belongs, in the format `groupName`@@`serviceName`. |
| `pageItems`[i].`metadata`    | `map<string, string>` | instance metadata.                                |

:::note
The heartbeat-related parameters `instanceHeartBeatInterval`, `instanceHeartBeatTimeOut`, and `ipDeleteTimeout`
are used to be compatible with heartbeat mode data from 1.x clients. Later versions may remove support for 1.x clients, and these three parameters will be deprecated at that time.
:::

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET "http://127.0.0.1:8080/v3/console/ns/instance/list?&serviceName=test&clusterName=DEFAULT&groupName=DEFAULT_GROUP&pageSize=10&pageNo=1"
```

* Response example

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

### 3.10. Update Instance Metadata

#### Description

You can use this API to update metadata for instances of a specified service, including weight and online/offline status. You cannot update the service name, group name, namespace, IP address, or port of an instance.

#### Since

`3.0.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ns/instance`

#### Request Parameters

| Name           | Type                    | Required | Description                                |
|---------------|-----------------------|----|-------------------------------------|
| `serviceName` | `string` | Yes  | service name.                                |
| `ip`          | `string` | Yes  | instance IP.                               |
| `port`        | `integer` | Yes  | instance port.                               |
| `groupName`   | `string` | No  | Group name to which the service belongs. The default is `DEFAULT_GROUP`. |
| `namespaceId` | `string` | No  | Namespace ID to which the service belongs. The default is `public`.           |
| `clusterName` | `string` | No  | Cluster to which the instance belongs. The default is `DEFAULT`.              |
| `ephemeral`   | `boolean` | No  | Whether the instance is ephemeral. The default is `true`.                  |
| `weight`      | `number` | No  | instance weight.                               |
| `healthy`     | `boolean` | No  | instance health status.                             |
| `enabled`     | `boolean` | No  | whether the instance is online.                            |
| `metadata`    | `string` | No  | instance metadata.                              |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description             |
|--------|----------|----------------|
| `data` | `string` | Fixed as `ok` when update succeeds. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT "http://127.0.0.1:8080/v3/console/ns/instance" -d 'serviceName=test&clusterName=DEFAULT&groupName=DEFAULT_GROUP&ip=1.1.1.1&port=3306&ephemeral=true&weight=100&enabled=false&metadata=%7B%22%E5%95%A6%E5%95%A6%E5%95%A6%26%E5%95%B5%E5%95%B5%E5%95%B5%22%3A%22xxx%22%7D'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

### 3.11. Delete Persistent Instance

#### Description

You can use this API to delete a **persistent instance** under a specified service. This API supports deleting only instances with `ephemeral=false`; it does not support deleting ephemeral instances.

#### Since

`3.2.2`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ns/instance`

#### Request Parameters

| Name        | Type      | Required | Description                                       |
| ------------- | --------- | ---- | ---------------------------------------------- |
| `serviceName` | `string`  | Yes   | service name.                                       |
| `ip`          | `string`  | Yes   | instance IP.                                       |
| `port`        | `integer` | Yes   | instance port.                                     |
| `groupName`   | `string`  | No   | Group name to which the service belongs. The default is `DEFAULT_GROUP`. |
| `namespaceId` | `string`  | No   | Namespace ID to which the service belongs. The default is `public`.       |
| `clusterName` | `string`  | No   | Cluster to which the instance belongs. The default is `DEFAULT`.              |
| `ephemeral`   | `boolean` | No   | Whether the instance is ephemeral. Only `false` is supported. The default is `false`. |
| `healthy`     | `boolean` | No   | Whether the instance is healthy. |
| `weight`      | `number`  | No   | Instance weight. |
| `enabled`     | `boolean` | No   | Whether the instance is enabled. |
| `metadata`    | `string`  | No   | Instance metadata as a JSON object string. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name | Type | Description                     |
| ------ | -------- | ------------------------ |
| `data` | `string` | Fixed as `ok` when deletion succeeds. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE "http://127.0.0.1:8080/v3/console/ns/instance?serviceName=test&clusterName=DEFAULT&groupName=DEFAULT_GROUP&ip=1.1.1.1&port=3306&ephemeral=false"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```

## 4. MCP Management

Nacos 3.3 adds unified MCP lifecycle endpoints (4.9–4.22). They identify resources by `namespaceId + mcpName`, with an exact `version` for version operations. New management integrations should use draft, submit, and publish. Sections 4.1–4.5 retain their compatibility operations, including direct publishing on create and update. See [AI Resource Lifecycle](../user/ai/ai-resource-lifecycle.md) for transitions and review workflows.

New resources default to `PUBLIC` under the built-in visibility policy. Use the scope endpoint for private visibility; subsequent publishing and updates preserve the stored scope. Lifecycle endpoints use the following response models, while compatibility endpoints retain their existing types.

| Type | Fields |
|------|--------|
| `McpServerVersionSummary` | `version`, `status`, `publishPipelineInfo`, `author`, `description`, `latest`, `createTime`, `updateTime` |
| `McpServerVersionDetail` | Summary fields plus the content and resource information listed below |

`McpServerVersionSummary.status` is `draft`, `reviewing`, `reviewed`, `online`, or `offline`. `latest` indicates the default version. The optional `publishPipelineInfo` is a JSON string containing review results that distinguish approval from rejection. `createTime` and `updateTime` are timestamps in milliseconds.

| Detail Field | Type | Description |
|--------------|------|-------------|
| `namespaceId` | `string` | Namespace ID. |
| `mcpName` | `string` | MCP server name. |
| `serverSpecification` | `McpServerBasicInfo` | Server definition; see the `serverSpecification` fields in section 4.2. |
| `toolSpecification` | `McpToolSpecification` | Tool definitions and metadata. |
| `resourceSpecification` | `McpResourceSpecification` | Resource and resource-template definitions. |
| `resourceStatus` | `string` | Resource status: `enable` or `disable`. |
| `owner` | `string` | Resource owner. |
| `scope` | `string` | Visibility scope: `PUBLIC` or `PRIVATE`. |
| `labels` | `map<string, string>` | Version labels, including the server-managed `latest`. |
| `editingVersion` | `string` | Current editable working version. |
| `reviewingVersion` | `string` | Version currently under review. |
| `onlineCount` | `integer` | Number of online versions. |
| `writable` | `boolean` | Whether the caller has write access to the resource. |

### 4.1. Query MCP Service Details

#### Description

You can use this API to query the details of a specified MCP service hosted on Nacos.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/mcp`

#### Request Parameters

| Name           | Type     | Required  | Description                                       |
|---------------|----------|-------|------------------------------------------|
| `namespaceId` | `string` | No     | Namespace ID of the MCP service. The default is `public`                 |
| `mcpId`       | `string` | One of two required | Deprecated compatibility ID. Provide at least one of this field and `mcpName`; both must identify the same resource when supplied together. |
| `mcpName`     | `string` | One of two required | MCP service name; recommended for new integrations. |
| `version`     | `string` | No     | version of the MCP service. If not specified, the latest version is returned                      |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                  | Type                  | Description                                                                                              |
|----------------------|-----------------------|-------------------------------------------------------------------------------------------------|
| `data` | `McpServerDetailInfo` | MCP service details. |
| `id`                 | `string` | MCP service ID, usually a UUID.                                                                               |
| `name`               | `string` | MCP service name.                                                                                         |
| `namespaceId`        | `string` | namespace ID to which the MCP service belongs.                                                                                 |
| `protocol`           | `string` | MCP protocol, such as `stdio`, `sse`, `streamable`, `http`, or `dubbo`.                                             |
| `frontProtocol`      | `string` | Frontend exposure protocol of the MCP service. It is generally used by protocol converters, such as gateways. If there is no converter, it is the same as `protocol`, such as `stdio`, `sse`, `streamable`, `http`, or `dubbo`. |
| `description`        | `string` | MCP service description.                                                                                       |
| `repository`         | `Repository` | MCP service code repository, with `url`, `source`, `id`, and `subfolder`. |
| `versionDetail`      | `ServerVersionDetail`       | queried version information of the MCP service.                                                                                  |
| `localServerConfig`  | `map<string, any>` | Startup information for a local **stdio** MCP service. Values can be any JSON type. |
| `remoteServerConfig` | `McpServerRemoteServiceConfig`  | When the MCP service type is **non-stdio**, this information exists and records remote service information.                                                           |
| `enabled`            | `boolean` | whether the MCP service is enabled.                                                                                      |
| `capabilities`       | `array<string>`                | Capability types supported by the MCP service, such as `TOOL`, `PROMPT`, or `RESOURCE`.                                                       |
| `backendEndpoints`   | `array<McpEndpointInfo>`                | When the MCP service type is **non-stdio**, this information exists and records specific address information for accessing the remote service.                                                      |
| `toolSpec`           | `McpToolSpecification` | This information exists when the capability types supported by the MCP service include `TOOL`; it records detailed tool configuration information.                                                        |
| `allVersions`        | `array<ServerVersionDetail>` | list of all version details of the MCP service.                                                                                |

The `ServerVersionDetail` structure is as follows:

| Name            | Type      | Description               |
|----------------|-----------|------------------|
| `version`      | `string` | version number of the MCP service.       |
| `release_date` | `string` | release time of the MCP service version.    |
| `is_latest`    | `boolean` | whether the MCP service version is the latest version. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/mcp?namespaceId=public&mcpName=test&mcpId=d7a64724-a556-4fe4-82fa-e806d43e00dc'
```
* Response example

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

### 4.2. Update MCP Service

#### Description

You can use this API to update an MCP service hosted on Nacos.

#### Since

`3.0.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/mcp`

#### Request Parameters

| Name                     | Type         | Required  | Description                                                      |
|-------------------------|--------------|-------|---------------------------------------------------------|
| `namespaceId`           | `string` | No     | Namespace ID of the MCP service. The default is `public`                                |
| `mcpName`               | `string` | No | Service name used when `serverSpecification.name` is empty. |
| `mcpId`                 | `string` | No | Deprecated compatibility ID used when `serverSpecification.id` is empty. |
| `latest`                | `boolean` | No | Whether to make this the latest version; defaults to `true`. |
| `serverSpecification`   | `string` | **Yes** | JSON-encoded `McpServerBasicInfo`. |
| `toolSpecification`     | `string` | No     | MCP service tool description details                                            |
| `endpointSpecification` | `string` | No | JSON-encoded remote service address details; required for non-`stdio` protocols. |
| `overrideExisting`      | `boolean` | No     | whether to overwrite the original `endpointSpecification` when updating the MCP service. It is not overwritten by default and takes effect only for non-`stdio` protocols |

The details of the `serverSpecification`, `toolSpecification`, and `endpointSpecification` parameters are as follows:

> serverSpecification

| Name                  | Type                  | Description                                                                                              |
|----------------------|-----------------------|-------------------------------------------------------------------------------------------------|
| `id`                 | `string` | Deprecated compatibility ID. Use the service name instead, or ensure both identify the same resource. |
| `name`               | `string` | MCP service name.                                                                                         |
| `protocol`           | `string` | MCP protocol, such as `stdio`, `sse`, `streamable`, `http`, or `dubbo`.                                             |
| `frontProtocol`      | `string` | Frontend exposure protocol of the MCP service. It is generally used by protocol converters, such as gateways. If there is no converter, it is the same as `protocol`, such as `stdio`, `sse`, `streamable`, `http`, or `dubbo`. |
| `description`        | `string` | MCP service description.                                                                                       |
| `repository`         | `Repository` | MCP service code repository, with `url`, `source`, `id`, and `subfolder`. |
| `versionDetail`      | `ServerVersionDetail`       | version information of the MCP service.                                                                                     |
| `version`            | `string` | Simple version information of the MCP service, mainly used for compatibility. If `versionDetail` is set, this field is invalid.                                               |    |
| `localServerConfig`  | `map<string, any>` | Startup information for a local **stdio** MCP service. Values can be any JSON type. |
| `remoteServerConfig` | `McpServerRemoteServiceConfig`  | When the MCP service type is **non-stdio**, this information exists and records remote service information.                                                           |
| `enabled`            | `boolean` | whether the MCP service is enabled.                                                                                      |
| `capabilities`       | `array<string>`                | Capability types supported by the MCP service, such as `TOOL`, `PROMPT`, or `RESOURCE`.                                                       |

The `ServerVersionDetail` structure is as follows:

| Name            | Type      | Description               |
|----------------|-----------|------------------|
| `version`      | `string` | version number of the MCP service.       |
| `release_date` | `string` | release time of the MCP service version.    |
| `is_latest`    | `boolean` | whether the MCP service version is the latest version. |

> toolSpecification

| Name               | Type                       | Description                                                                                      |
|-------------------|----------------------------|-----------------------------------------------------------------------------------------|
| `tools`           | `array<McpTool>`            | Tool list provided by this MCP Server. Refer to the standard MCP protocol definition of MCP Tool.                                             |
| `toolsMeta`       | `map<string, McpToolMeta>` | Additional metadata information of tools provided by this MCP Server. It can extend information that is not defined in the standard MCP protocol but is required during use. The key is the `name` of `McpTool`, and the value is extended metadata. |
| `securitySchemes` | `array<SecurityScheme>`     | Security schemes of the MCP tool. Refer to the standard MCP protocol.                                                                   |

The `McpTool` structure is as follows:

| Name           | Type                  | Description                                            |
|---------------|-----------------------|-----------------------------------------------|
| `name`        | `string` | MCP tool name                                     |
| `description` | `string` | MCP tool description                                     |
| `inputSchema` | `map<string, any>` | Input JSON Schema of the MCP tool, including types, required fields, and descriptions. Schema keyword values can be any JSON type. |

The `McpToolMeta` structure is as follows:

| Name             | Type                  | Description                             |
|-----------------|-----------------------|--------------------------------|
| `invokeContext` | `map<string, string>` | Context information when the MCP tool is called, such as the backend service `Path`. |
| `enabled`       | `boolean` | whether the MCP tool is enabled.                     |
| `templates`     | `map<string, any>` | Templates used to map parameters during protocol conversion. Template values can be any JSON type. |

The `SecurityScheme` structure is as follows:

| Name                 | Type     | Description                                                                                |
|---------------------|----------|-----------------------------------------------------------------------------------|
| `id`                | `string` | Security scheme ID, which is used and referenced by MCP tools.                                                            |
| `type`              | `string` | Security scheme type. Possible values include `http`, `apiKey`, `localEnv`, or other custom extensions.                                |
| `scheme`            | `string` | Security scheme subtype. Used when `type` is `http`. Possible values include `basic` or `bearer`.                       |
| `in`                | `string` | Security scheme location. Possible values include `query` and `header`.                                                   |
| `name`              | `string` | Security scheme name. Used when `type` is `apiKey` or `localEnv`. For example, the key name of `apiKey` or the environment name of `localEnv`. |
| `defaultCredential` | `string` | Default credential used when no identity is entered in the configuration parameters. Optional.                                                             |

> endpointSpecification

| Name    | Type                  | Description                                                                                                                               |
|--------|-----------------------|----------------------------------------------------------------------------------------------------------------------------------|
| `type` | `string` | Backend service type of the MCP endpoint. Valid values are `REF` and `DIRECT`.                                                                                           |
| `data` | `map<string, string>` | Actual backend service data of the MCP endpoint. Different parameters are passed based on `type`. For example, `REF` passes `namespaceId`, `groupName`, and `serviceName`; `DIRECT` passes `address` and `port`. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description         |
|--------|----------|------------|
| `data` | `string` | MCP service update result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/mcp' \
-d 'namespaceId=public' \
-d 'mcpName=test' \
-d 'serverSpecification={"protocol":"stdio","frontProtocol":"stdio","name":"test","id":"d7a64724-a556-4fe4-82fa-e806d43e00dc","description":"ceshi","versionDetail":{"version":"1.0.0"},"enabled":true,"localServerConfig":{"test":{}}}'
```
* Response example

```json
{
  "code" : 0,
  "message" : "success",
  "data" : "ok"
}
```

### 4.3. Create MCP Service

#### Description

You can use this API to create an MCP service hosted on Nacos. It can be an MCP service converted from an existing API, or an MCP service from the MCP marketplace.

#### Since

`3.0.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/mcp`

#### Request Parameters

| Name                     | Type         | Required  | Description                             |
|-------------------------|--------------|-------|--------------------------------|
| `namespaceId`           | `string` | No     | Namespace ID of the MCP service. The default is `public`       |
| `mcpName`               | `string` | No | Service name used when `serverSpecification.name` is empty. At least one location must provide the name. |
| `mcpId`                 | `string` | No | Deprecated compatibility ID used when `serverSpecification.id` is empty. Omit it for new services. |
| `serverSpecification`   | `string` | **Yes** | JSON-encoded `McpServerBasicInfo`. |
| `toolSpecification`     | `string` | No     | MCP service tool description details                   |
| `endpointSpecification` | `string` | No | JSON-encoded remote service address details; required for non-`stdio` protocols. |

The details of the `serverSpecification`, `toolSpecification`, and `endpointSpecification` parameters are as follows:

> serverSpecification

| Name                  | Type                  | Description                                                                                              |
|----------------------|-----------------------|-------------------------------------------------------------------------------------------------|
| `id`                 | `string` | MCP service ID, usually a UUID. It does not need to be passed; the system generates it automatically.                                                                   |
| `name`               | `string` | MCP service name.                                                                                         |
| `protocol`           | `string` | MCP protocol, such as `stdio`, `sse`, `streamable`, `http`, or `dubbo`.                                             |
| `frontProtocol`      | `string` | Frontend exposure protocol of the MCP service. It is generally used by protocol converters, such as gateways. If there is no converter, it is the same as `protocol`, such as `stdio`, `sse`, `streamable`, `http`, or `dubbo`. |
| `description`        | `string` | MCP service description.                                                                                       |
| `repository`         | `Repository` | MCP service code repository, with `url`, `source`, `id`, and `subfolder`. |
| `versionDetail`      | `ServerVersionDetail`       | version information of the MCP service.                                                                                     |
| `version`            | `string` | Simple version information of the MCP service, mainly used for compatibility. If `versionDetail` is set, this field is invalid.                                               |    |
| `localServerConfig`  | `map<string, any>` | Startup information for a local **stdio** MCP service. Values can be any JSON type. |
| `remoteServerConfig` | `McpServerRemoteServiceConfig`  | When the MCP service type is **non-stdio**, this information exists and records remote service information.                                                           |
| `enabled`            | `boolean` | whether the MCP service is enabled.                                                                                      |
| `capabilities`       | `array<string>`                | Capability types supported by the MCP service, such as `TOOL`, `PROMPT`, or `RESOURCE`.                                                       |

The `ServerVersionDetail` structure is as follows:

| Name            | Type      | Description               |
|----------------|-----------|------------------|
| `version`      | `string` | version number of the MCP service.       |
| `release_date` | `string` | release time of the MCP service version.    |
| `is_latest`    | `boolean` | whether the MCP service version is the latest version. |

> toolSpecification

| Name               | Type                       | Description                                                                                      |
|-------------------|----------------------------|-----------------------------------------------------------------------------------------|
| `tools`           | `array<McpTool>`            | Tool list provided by this MCP Server. Refer to the standard MCP protocol definition of MCP Tool.                                             |
| `toolsMeta`       | `map<string, McpToolMeta>` | Additional metadata information of tools provided by this MCP Server. It can extend information that is not defined in the standard MCP protocol but is required during use. The key is the `name` of `McpTool`, and the value is extended metadata. |
| `securitySchemes` | `array<SecurityScheme>`     | Security schemes of the MCP tool. Refer to the standard MCP protocol.                                                                   |

The `McpTool` structure is as follows:

| Name           | Type                  | Description                                            |
|---------------|-----------------------|-----------------------------------------------|
| `name`        | `string` | MCP tool name                                     |
| `description` | `string` | MCP tool description                                     |
| `inputSchema` | `map<string, any>` | Input JSON Schema of the MCP tool, including types, required fields, and descriptions. Schema keyword values can be any JSON type. |

The `McpToolMeta` structure is as follows:

| Name             | Type                  | Description                             |
|-----------------|-----------------------|--------------------------------|
| `invokeContext` | `map<string, string>` | Context information when the MCP tool is called, such as the backend service `Path`. |
| `enabled`       | `boolean` | whether the MCP tool is enabled.                     |
| `templates`     | `map<string, any>` | Templates used to map parameters during protocol conversion. Template values can be any JSON type. |

The `SecurityScheme` structure is as follows:

| Name                 | Type     | Description                                                                                |
|---------------------|----------|-----------------------------------------------------------------------------------|
| `id`                | `string` | Security scheme ID, which is used and referenced by MCP tools.                                                            |
| `type`              | `string` | Security scheme type. Possible values include `http`, `apiKey`, `localEnv`, or other custom extensions.                                |
| `scheme`            | `string` | Security scheme subtype. Used when `type` is `http`. Possible values include `basic` or `bearer`.                       |
| `in`                | `string` | Security scheme location. Possible values include `query` and `header`.                                                   |
| `name`              | `string` | Security scheme name. Used when `type` is `apiKey` or `localEnv`. For example, the key name of `apiKey` or the environment name of `localEnv`. |
| `defaultCredential` | `string` | Default credential used when no identity is entered in the configuration parameters. Optional.                                                             |

> endpointSpecification

| Name    | Type                  | Description                                                                                                                               |
|--------|-----------------------|----------------------------------------------------------------------------------------------------------------------------------|
| `type` | `string` | Backend service type of the MCP endpoint. Valid values are `REF` and `DIRECT`.                                                                                           |
| `data` | `map<string, string>` | Actual backend service data of the MCP endpoint. Different parameters are passed based on `type`. For example, `REF` passes `namespaceId`, `groupName`, and `serviceName`; `DIRECT` passes `address` and `port`. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description         |
|--------|----------|------------|
| `data` | `string` | ID of the newly created MCP service. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/mcp' \
-d 'namespaceId=public' \
-d 'mcpName=test' \
-d 'serverSpecification={"protocol":"stdio","frontProtocol":"stdio","name":"test","id":"","description":"ceshi","versionDetail":{"version":"1.0.0"},"enabled":true,"localServerConfig":{"test":{}}}'
```
* Response example

```json
{
  "code" : 0,
  "message" : "success",
  "data" : "58e5b430-b16d-4f28-9334-edb64303dc23"
}
```

### 4.4. Delete MCP Service

#### Description

You can use this API to delete an MCP service hosted on Nacos.

#### Since

`3.0.0`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/mcp`

#### Request Parameters

| Name           | Type     | Required  | Description                                       |
|---------------|----------|-------|------------------------------------------|
| `namespaceId` | `string` | No     | Namespace ID of the MCP service. The default is `public`                 |
| `mcpId`       | `string` | One of two required | Deprecated compatibility ID. Provide at least one of this field and `mcpName`; both must identify the same resource when supplied together. |
| `mcpName`     | `string` | One of two required | MCP service name; recommended for new integrations. |
| `version`     | `string` | No     | version of the MCP service. If not specified, the latest version is used                       |


#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description         |
|--------|----------|------------|
| `data` | `string` | MCP service deletion result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/mcp?namespaceId=public&mcpName=test&mcpId=d7a64724-a556-4fe4-82fa-e806d43e00dc'
```
* Response example

```json
{
  "code" : 0,
  "message" : "success",
  "data" : "ok"
}
```

### 4.5. Query MCP Service List

#### Description

You can use this API to query the list of MCP services hosted on Nacos.

#### Since

`3.0.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/mcp/list`

#### Request Parameters

| Name           | Type     | Required  | Description                                                     |
|---------------|----------|-------|--------------------------------------------------------|
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |
| `namespaceId` | `string` | No     | Namespace ID of the MCP service. The default is `public`                               |
| `mcpName`     | `string`   | No     | MCP service name pattern. Queries all MCP services when empty. When `search` is `blur`, `*` can be used for fuzzy search |
| `search`      | `string` | No     | blur or accurate                  |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                                           | Type                  | Description                                                                                              |
|-----------------------------------------------|-----------------------|-------------------------------------------------------------------------------------------------|
| `totalCount`                                  | `integer` | total number of services that match the condition.                                                                                     |
| `pageNumber`                                  | `integer` | current page number, starts from `1`.                                                                                    |
| `pagesAvailable`                              | `integer` | available pages.                                                                                           |
| `pageItems`                                   | `array<McpServerBasicInfo>`                | service list.                                                                                           |
| `pageItems`[i].`id`                           | `string` | MCP service ID, usually a UUID.                                                                               |
| `pageItems`[i].`name`                         | `string` | MCP service name.                                                                                         |
| `pageItems`[i].`protocol`                     | `string` | MCP protocol, such as `stdio`, `sse`, `streamable`, `http`, or `dubbo`.                                             |
| `pageItems`[i].`frontProtocol`                | `string` | Frontend exposure protocol of the MCP service. It is generally used by protocol converters, such as gateways. If there is no converter, it is the same as `protocol`, such as `stdio`, `sse`, `streamable`, `http`, or `dubbo`. |
| `pageItems`[i].`description`                  | `string` | MCP service description.                                                                                       |
| `pageItems`[i].`repository`                   | `string` | repository of the MCP service.                                                                                     |                                                                                          |
| `pageItems`[i].`versionDetail`                | `ServerVersionDetail`       | current latest version information of the MCP service.                                                                                 |
| `pageItems`[i].`localServerConfig`            | `map<string, any>` | Startup information for a local **stdio** MCP service. Values can be any JSON type. |
| `pageItems`[i].`remoteServerConfig`           | `McpServerRemoteServiceConfig`  | When the MCP service type is **non-stdio**, this information exists and records remote service information.                                                           |
| `pageItems`[i].`latestPublishedVersion`       | `string` | version number of the latest MCP service version.                                                                                  |
| `pageItems`[i].`versionDetails`               | `array<ServerVersionDetail>` | list of MCP service version details.                                                                                   |
| `pageItems`[i].`capabilities`                 | `array<string>`                | Capability types supported by the MCP service, such as `TOOL`, `PROMPT`, or `RESOURCE`.                                                       |

The `ServerVersionDetail` structure is as follows:

| Name            | Type      | Description               |
|----------------|-----------|------------------|
| `version`      | `string` | version number of the MCP service.       |
| `release_date` | `string` | release time of the MCP service version.    |
| `is_latest`    | `boolean` | whether the MCP service version is the latest version. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/mcp/list?pageNo=1&pageSize=100&namespaceId=public&search=blur'
```
* Response example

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

### 4.6. Import MCP Tools

#### Description

You can use this API to directly obtain and import MCP tools by specifying an MCP `URL`, avoiding manual entry one by one.

#### Since

`3.0.3`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/mcp/importToolsFromMcp`

#### Request Parameters

| Name             | Type     | Required  | Description                                      |
|-----------------|----------|-------|-----------------------------------------|
| `transportType` | `string` | **Yes** | Transport protocol type of the MCP service, `mcp-sse` or `mcp-streamable` |
| `baseUrl`       | `string` | **Yes** | baseURL of the MCP service                           |
| `endpoint`      | `string` | **Yes** | accessible endpoint of the MCP service                             |
| `authToken`     | `string` | No     | identity token used to access the MCP service                         |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type                   | Description                                                                                                       |
|--------|------------------------|----------------------------------------------------------------------------------------------------------|
| `data` | `array<McpSchema.Tool>` | MCP tool metadata information that complies with the [standard MCP tool metadata definition](https://modelcontextprotocol.io/specification/2025-06-18/server/tools#tool). |
| `data[].inputSchema` | `JsonSchema` | Input JSON Schema object; preserves constraints such as `type`, `required`, and `additionalProperties`. |
| `data[].inputSchema.properties` | `map<string, any>` | Maps input property names to Schema definitions. |
| `data[].inputSchema.$defs` | `map<string, any>` | Reusable Schema definitions. |
| `data[].inputSchema.definitions` | `map<string, any>` | Reusable definitions for older JSON Schema versions. |
| `data[].outputSchema` | `map<string, any>` | Output JSON Schema of the tool. |
| `data[]._meta` | `map<string, any>` | Additional tool metadata; values can be any JSON type. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/mcp/importToolsFromMcp?transportType=mcp-sse&baseUrl=%2Fsse&endpoint=http%3A%2F%2Flocalhost'
```
* Response example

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

### 4.7. Validate MCP Services to Import

#### Description

You can use this API to validate whether the MCP service content to import complies with the rules. The response includes valid and invalid counts, and invalid services contain error information in the corresponding fields.

#### Since

`3.1.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/mcp/import/validate`

#### Request Parameters

| Name           | Type     | Required  | Description                                      |
|---------------|----------|-------|-----------------------------------------|
| `namespaceId` | `string` | No     | namespace ID of the MCP service                            |
| `importType`  | `string` | **Yes** | enum of `file`, `json`, `url`           |
| `data`        | `string` | **Yes** | content of the import data                                 |
| `overrideExisting` | `boolean` | No | Whether to overwrite an existing service. The default is `false`. |
| `validateOnly` | `boolean` | No | Whether to validate without importing. The default is `false`. |
| `skipInvalid` | `boolean` | No | Whether to skip invalid services. The default is `false`. |
| `selectedServers` | `array<string>` | No | Services selected for validation; an empty value selects all services. |
| `cursor`      | `string` | No     | Optional start cursor for URL-based import pagination. |
| `limit`       | `integer` | No     | page size for pagination                                  |
| `search`      | `string`   | No     | Optional fuzzy search keyword for registry import listing. Only used when importType is 'url'. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name              | Type                            | Description        |
|------------------|---------------------------------|-----------|
| `data` | `McpServerImportValidationResult` | MCP import validation result. |
| `valid`          | `boolean` | whether the imported services are valid. |
| `totalCount`     | `integer` | total number of imported services.   |
| `validCount`     | `integer` | number of valid imported services. |
| `invalidCount`   | `integer` | number of invalid imported services. |
| `duplicateCount` | `integer` | number of duplicate imported services. |
| `servers`        | `array<McpServerValidationItem>` | imported service list.   |
| `errors`         | `array<string>`                  | imported service error list. |

The `McpServerValidationItem` description is as follows:

| Name          | Type      | Description       |
|--------------|-----------|----------|
| `serverName` | `string` | service name.    |
| `serverId`   | `string` | service ID.    |
| `status`     | `string` | service status.    |
| `selected`   | `boolean` | whether the service is selected. |
| `exists`     | `boolean` | whether the service already exists. |

#### Examples

* Request example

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
* Response example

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

### 4.8. Import MCP Services

#### Description

You can use this API to directly import MCP services by using a `file`, `JSON`, or specified MCP `URL`, avoiding manual entry one by one.

#### Since

`3.1.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/mcp/import/execute`

#### Request Parameters

| Name                | Type      | Required  | Description                                      |
|--------------------|-----------|-------|-----------------------------------------|
| `namespaceId`      | `string` | No     | namespace ID of the MCP service                            |
| `importType`       | `string` | **Yes** | enum of `file`, `json`, `url`           |
| `data`             | `string` | **Yes** | content of the import data                                 |
| `cursor`           | `string` | No     | Optional start cursor for URL-based import pagination. |
| `limit`            | `integer` | No     | page size for pagination                                  |
| `search`           | `string`    | No     | Optional fuzzy search keyword for registry import listing. Only used when importType is 'url'. |
| `overrideExisting` | `boolean` | No     | Whether to overwrite the service if it already exists during import. The default is `false`.              |                                    |
| `validateOnly`     | `boolean` | No     | Whether to validate without performing the import. The default is `false`. |
| `skipInvalid`      | `boolean` | No     | Whether to ignore invalid services with errors during import. The default is `false`.              |
| `selectedServers`  | `array<string>` | No     | Selected services to import. Empty means importing all services. |


#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name            | Type                          | Description        |
|----------------|-------------------------------|-----------|
| `data` | `McpServerImportResponse` | MCP import execution result. |
| `success`      | `boolean` | whether service import succeeded. |
| `totalCount`   | `integer` | total number of imported services.   |
| `successCount` | `integer` | number of services imported successfully. |
| `failedCount`  | `integer` | number of services that failed to import. |
| `skippedCount` | `integer` | number of services skipped during import. |
| `results`      | `array<McpServerImportResult>` | imported service list.   |

The `McpServerImportResult` description is as follows:

| Name            | Type      | Description                     |
|----------------|-----------|------------------------|
| `serverName`   | `string` | service name.                  |
| `serverId`     | `string` | service ID.                  |
| `status`       | `string` | service import status.                |
| `errorMessage` | `string` | error information for service import failure. Exists only when import fails. |


#### Examples

* Request example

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
* Response example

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

### 4.9. List MCP Lifecycle Versions

#### Description

Lists version summaries by name, including drafts and versions under review.

#### Since

`3.3.0`

#### Request Method

`GET`

#### Authorization

Requires user identity with read permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/versions`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `status` | `string` | No | Version status: `draft`, `reviewing`, `reviewed`, `online`, or `offline`; omit to list all statuses. |
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `Page<McpServerVersionSummary>` | Version summary page. |
| `data.totalCount` | `integer` | Total matching versions. |
| `data.pageNumber` | `integer` | Current page number. |
| `data.pagesAvailable` | `integer` | Total available pages. |
| `data.pageItems` | `array<McpServerVersionSummary>` | Version summaries on this page. |

#### Examples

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

### 4.10. Get MCP Lifecycle Version Details

#### Description

Reads the content, lifecycle status, and resource information of an exact version. `writable` indicates the caller's write permission, not whether any version content can be edited.

#### Since

`3.3.0`

#### Request Method

`GET`

#### Authorization

Requires user identity with read permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/version`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `version` | `string` | **Yes** | Exact version number, not a label. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `McpServerVersionDetail` | Version metadata; see the model descriptions at the start of this chapter. |

#### Examples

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

### 4.11. Create an MCP Draft

#### Description

Creates a resource and its draft, or a subsequent draft for an existing resource. Creating a draft does not expose that version to clients. This example uses `stdio`, so no remote endpoint is required.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

Requires user identity with write permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/draft`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `version` | `string` | **Yes** | Exact version number, not a label. |
| `serverSpecification` | `string` | **Yes** | `McpServerBasicInfo` JSON object string. Repeated name or version values must match the form; `id` is not accepted. |
| `toolSpecification` | `string` | No | `McpToolSpecification` JSON object string describing tools and their metadata. |
| `resourceSpecification` | `string` | No | `McpResourceSpecification` JSON object string describing resources and resource templates. |
| `endpointSpecification` | `string` | No | `McpEndpointSpec` JSON object string; conditionally required for non-`stdio` servers. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `McpServerVersionDetail` | Version metadata; see the model descriptions at the start of this chapter. |

#### Examples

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

### 4.12. Update an MCP Draft

#### Description

Replaces the content of the exact current draft. Only a `draft` version can be edited. Submit the complete Server, Tools, Resources, and endpoint configuration that must be retained.

#### Since

`3.3.0`

#### Request Method

`PUT`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

Requires user identity with write permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/draft`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `version` | `string` | **Yes** | Exact version number, not a label. |
| `serverSpecification` | `string` | **Yes** | `McpServerBasicInfo` JSON object string. Repeated name or version values must match the form; `id` is not accepted. |
| `toolSpecification` | `string` | No | `McpToolSpecification` JSON object string describing tools and their metadata. |
| `resourceSpecification` | `string` | No | `McpResourceSpecification` JSON object string describing resources and resource templates. |
| `endpointSpecification` | `string` | No | `McpEndpointSpec` JSON object string; conditionally required for non-`stdio` servers. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `McpServerVersionDetail` | Version metadata; see the model descriptions at the start of this chapter. |

#### Examples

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

### 4.13. Delete an MCP Draft

#### Description

Deletes the exact current draft. This endpoint cannot delete a published version.

#### Since

`3.3.0`

#### Request Method

`DELETE`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

Requires user identity with write permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/draft`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `version` | `string` | **Yes** | Exact version number, not a label. |

#### Response Data

The unified response has `code=0` and `data=null` on success.

#### Examples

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

### 4.14. Submit an MCP Version

#### Description

Submits a draft to the publishing workflow. An applicable review pipeline moves it to `reviewing`; without one, it is published directly as `online`. The response example shows submission for review.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

Requires user identity with write permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/submit`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `version` | `string` | **Yes** | Exact version number, not a label. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `McpServerVersionSummary` | Version metadata; see the model descriptions at the start of this chapter. |

#### Examples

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

### 4.15. Publish an MCP Version

#### Description

Publishes an approved `reviewed` version as `online` and moves `latest` to it. Rejected versions may also be `reviewed`; status alone does not establish approval.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

Requires user identity with write permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/publish`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `version` | `string` | **Yes** | Exact version number, not a label. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `McpServerVersionSummary` | Version metadata; see the model descriptions at the start of this chapter. |

#### Examples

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

### 4.16. Force-publish an MCP Version

#### Description

Bypasses the review pipeline to publish a `draft`, `reviewing`, or `reviewed` version as `online` and update `latest`. This administrative operation requires additional authorization and auditing; use submit and publish for the normal workflow.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

Requires user identity with write permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/force-publish`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `version` | `string` | **Yes** | Exact version number, not a label. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `McpServerVersionSummary` | Version metadata; see the model descriptions at the start of this chapter. |

#### Examples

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

### 4.17. Redraft an MCP Version

#### Description

Returns the current `reviewed` working version to `draft` for further editing and resubmission.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

Requires user identity with write permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/redraft`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `version` | `string` | **Yes** | Exact version number, not a label. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `McpServerVersionSummary` | Version metadata; see the model descriptions at the start of this chapter. |

#### Examples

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

### 4.18. Bring an MCP Version Online

#### Description

Restores an `offline` version to `online` and moves `latest` to it.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

Requires user identity with write permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/online`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `version` | `string` | **Yes** | Exact version number, not a label. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `McpServerVersionSummary` | Version metadata; see the model descriptions at the start of this chapter. |

#### Examples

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

### 4.19. Take an MCP Version Offline

#### Description

Changes an `online` version to `offline`, removing it from client discovery. If it was `latest`, the server selects another online version or removes `latest` when none remains. This does not stop an independently deployed MCP process.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

Requires user identity with write permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/offline`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `version` | `string` | **Yes** | Exact version number, not a label. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `McpServerVersionSummary` | Version metadata; see the model descriptions at the start of this chapter. |

#### Examples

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

### 4.20. Update MCP Version Labels

#### Description

Replaces the complete custom version-label map. Labels must target online versions. The server maintains `latest`; this endpoint cannot change it.

#### Since

`3.3.0`

#### Request Method

`PUT`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

Requires user identity with write permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/labels`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `labels` | `string` | No | `map<string, string>` JSON object string mapping custom labels to online versions. Omit or send `{}` to clear custom labels while preserving `latest`. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `map<string, string>` | Updated version-label map. |

#### Examples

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

### 4.21. Update MCP Resource Status

#### Description

Enables or disables the MCP resource without changing version states. Disabling removes it from client discovery; re-enabling restores its existing online versions.

#### Since

`3.3.0`

#### Request Method

`PUT`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

Requires user identity with write permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/status`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `enabled` | `boolean` | **Yes** | `true` enables the resource; `false` disables it. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `string` | `ok` on success. |

#### Examples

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

### 4.22. Update MCP Visibility Scope

#### Description

Sets resource visibility to `PUBLIC` or `PRIVATE` without changing version states. `PUBLIC` does not disable API authentication.

#### Since

`3.3.0`

#### Request Method

`PUT`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

Requires user identity with write permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/mcp/scope`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `mcpName` | `string` | **Yes** | MCP server name. |
| `scope` | `string` | **Yes** | Visibility scope: `PUBLIC` or `PRIVATE`. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `string` | `ok` on success. |

#### Examples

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

## 5. A2A Registry

### 5.1. Query AgentCard List

#### Description

You can use this API to query the list of AgentCards hosted on Nacos.

#### Since

`3.1.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/a2a/list`

#### Request Parameters

| Name           | Type     | Required  | Description                                              |
|---------------|----------|-------|-------------------------------------------------|
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |
| `namespaceId` | `string` | No     | Namespace ID of the AgentCard. The default is `public`                    |
| `agentName`   | `string` | No     | AgentCard name. Queries all AgentCards when empty                   |
| `search`      | `string` | **Yes** | blur or accurate |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                                     | Type                       | Description                                                                                                     |
|-----------------------------------------|----------------------------|--------------------------------------------------------------------------------------------------------|
| `totalCount`                            | `integer` | total number of services that match the condition.                                                                                            |
| `pageNumber`                            | `integer` | current page number, starts from `1`.                                                                                           |
| `pagesAvailable`                        | `integer` | available pages.                                                                                                  |
| `pageItems`                             | `array<AgentCardVersionInfo>`                     | service list.                                                                                                  |
| `pageItems`[i].`protocolVersion`        | `string` | A2A protocol version of the AgentCard.                                                                                     |
| `pageItems`[i].`name`                   | `string` | AgentCard name.                                                                                          |
| `pageItems`[i].`description`            | `string` | AgentCard description.                                                                                          |
| `pageItems`[i].`version`                | `string` | AgentCard version number.                                                                                         |
| `pageItems`[i].`iconUrl`                | `string` | AgentCard icon URL.                                                                                     |
| `pageItems`[i].`capabilities`           | `AgentCapabilities`          | AgentCard capabilities, matching [A2A standard capabilities](https://a2a-protocol.org/latest/specification/#552-agentcapabilities-object). |
| `pageItems`[i].`skills`                 | `array<AgentSkill>`         | AgentCard skill list, matching [A2A standard skills](https://a2a-protocol.org/latest/specification/#554-agentskill-object).      |
| `pageItems`[i].`latestPublishedVersion` | `string` | latest published version of the AgentCard.                                                                                      |
| `pageItems`[i].`versionDetails`         | `array<AgentVersionDetail>` | all version details of the AgentCard.                                                                                      |
| `pageItems`[i].`registrationType`       | `string` | Default registration type of the AgentCard. Valid values are `URL` and `SERVICE`.                                                                    |

The `AgentVersionDetail` structure contains the following fields:

| Name         | Type      | Description              |
|-------------|-----------|-----------------|
| `version`   | `string` | AgentCard version number.  |
| `createdAt` | `string` | creation time of this version.       |
| `updatedAt` | `string` | last update time of this version.     |
| `latest`    | `boolean` | whether this version is marked as the latest published version. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/a2a/list?pageNo=1&pageSize=100&namespaceId=public&search=blur'
```
* Response example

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

### 5.2. Query Version List of a Specified AgentCard

#### Description

You can use this API to query the version list of a specified AgentCard hosted on Nacos.

#### Since

`3.1.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/a2a/version/list`

#### Request Parameters

| Name           | Type     | Required  | Description                          |
|---------------|----------|-------|-----------------------------|
| `namespaceId` | `string` | No     | Namespace to which the AgentCard belongs. The default is `public` |
| `agentName`   | `string` | **Yes** | AgentCard name                |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                   | Type      | Description              |
|-----------------------|-----------|-----------------|
| `data`[i].`version`   | `string` | AgentCard version number.  |
| `data`[i].`createdAt` | `string` | creation time of this version.       |
| `data`[i].`updatedAt` | `string` | last update time of this version.     |
| `data`[i].`latest`    | `boolean` | whether this version is marked as the latest published version. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/a2a/version/list?namespaceId=public&agentName=GeoSpatial+Route+Planner+Agent'
```
* Response example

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

### 5.3. Query AgentCard Details

#### Description

You can use this API to query details of a specified AgentCard hosted on Nacos.

#### Since

`3.1.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/a2a`

#### Request Parameters

| Name                | Type     | Required  | Description                                                                                 |
|--------------------|----------|-------|------------------------------------------------------------------------------------|
| `namespaceId`      | `string` | No     | Namespace to which the AgentCard belongs. The default is `public`                                                        |
| `agentName`        | `string` | **Yes** | AgentCard name                                                                       |
| `version`          | `string` | No     | AgentCard version number. Returns the latest version details when empty                                                          |
| `registrationType` | `string` | No     | Default registration type of the AgentCard. Valid values are `URL` and `SERVICE`. If not specified, the `url` is generated based on the default `registrationType` of this AgentCard. |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name                                 | Type                              | Description                                                                                                       |
|-------------------------------------|-----------------------------------|----------------------------------------------------------------------------------------------------------|
| `data` | `AgentCardDetailInfo` | A2A AgentCard details. |
| `protocolVersion`                   | `string` | A2A protocol version of the AgentCard.                                                                                       |
| `name`                              | `string` | AgentCard name.                                                                                            |
| `description`                       | `string` | AgentCard description.                                                                                            |
| `version`                           | `string` | AgentCard version number.                                                                                           |
| `iconUrl`                           | `string` | AgentCard icon URL.                                                                                       |
| `capabilities`                      | `AgentCapabilities`                 | AgentCard capabilities, matching [A2A standard capabilities](https://a2a-protocol.org/latest/specification/#552-agentcapabilities-object).   |
| `skills`                            | `array<AgentSkill>`                | AgentCard skill list, matching [A2A standard skills](https://a2a-protocol.org/latest/specification/#554-agentskill-object).        |
| `url`                               | `string` | default access URL of the AgentCard.                                                                                      |
| `preferredTransport`                | `string` | transport protocol of the default access URL of the AgentCard. It should be `JSONRPC`, `GRPC`, or `HTTP+JSON`.                                                  |
| `additionalInterfaces`              | `array<AgentInterface>`            | List of all accessible AgentCard interfaces, matching the [A2A standard](https://a2a-protocol.org/latest/specification/#555-agentinterface-object). |
| `provider`                          | `AgentProvider`                   | AgentCard provider information, matching the [A2A standard](https://a2a-protocol.org/latest/specification/#551-agentprovider-object).      |
| `documentationUrl`                  | `string` | AgentCard documentation URL.                                                                                        |
| `securitySchemes`                   | `map<string, SecurityScheme>`     | AgentCard security configuration definition, matching the [A2A standard](https://a2a-protocol.org/latest/specification/#553-securityscheme-object).     |
| `security`                          | `array<map<string, array<string>>>` | list of all security requirement objects of the AgentCard.                                                                                    |
| `defaultInputModes`                 | `array<string>`                    | all default input modes of the AgentCard.                                                                                      |
| `defaultOutputModes`                | `array<string>`                    | all default output modes of the AgentCard.                                                                                      |
| `supportsAuthenticatedExtendedCard` | `boolean` | whether the AgentCard supports authenticated extended cards.                                                                                     |
| `registrationType`                  | `string` | Default registration type of the AgentCard. Valid values are `URL` and `SERVICE`.                                                                      |
| `latestVersion`                     | `boolean` | whether the current AgentCard version is the latest version.                                                                                    |


#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/a2a?namespaceId=public&agentName=GeoSpatial+Route+Planner+Agent&version=1.0.0&registrationType=SERVICE'
```
* Response example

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

### 5.4. Update AgentCard

#### Description

You can use this API to update an AgentCard hosted on Nacos.

#### Since

`3.1.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/a2a`

#### Request Parameters

| Name                | Type        | Required  | Description                                                                                                              |
|--------------------|-------------|-------|-----------------------------------------------------------------------------------------------------------------|
| `namespaceId`      | `string` | No     | Namespace to which the AgentCard belongs. The default is `public`                                                                                     |
| `agentCard`        | `string` | **Yes** | Complete AgentCard object. For details, see the [standard AgentCard](https://a2a-protocol.org/latest/specification/#55-agentcard-object-structure). |
| `registrationType` | `string` | No     | Default registration type of the AgentCard. Valid values are `URL` and `SERVICE`. If not specified, the `url` is generated based on the default `registrationType` of this AgentCard.                              |
| `setAsLatest`      | `boolean` | No     | Whether to set this version as the latest published version. The default is `false`.                                                                                         |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description               |
|--------|----------|------------------|
| `data` | `string` | AgentCard service update result. |


#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/a2a' \
-d 'namespaceId=public' \
--data-urlencode 'agentCard={"protocolVersion":"0.2.9","name":"GeoSpatial Route Planner Agent","description":"Provides advanced route planning, traffic analysis, and custom map generation services. This agent can calculate optimal routes, estimate travel times considering real-time traffic, and create personalized maps with points of interest.","url":"https://georoute-agent.example.com/a2a/v1","preferredTransport":"JSONRPC","additionalInterfaces":[{"url":"https://georoute-agent.example.com/a2a/v1","transport":"JSONRPC"},{"url":"https://georoute-agent.example.com/a2a/grpc","transport":"GRPC"},{"url":"https://georoute-agent.example.com/a2a/json","transport":"HTTP+JSON"}],"provider":{"organization":"Example Geo Services Inc.","url":"https://www.examplegeoservices.com"},"iconUrl":"https://georoute-agent.example.com/icon.png","version":"1.2.0","documentationUrl":"https://docs.examplegeoservices.com/georoute-agent/api","capabilities":{"streaming":true,"pushNotifications":true,"stateTransitionHistory":false},"securitySchemes":{"google":{"type":"openIdConnect","openIdConnectUrl":"https://accounts.google.com/.well-known/openid-configuration"}},"security":[{"google":["openid","profile","email"]}],"defaultInputModes":["application/json","text/plain"],"defaultOutputModes":["application/json","image/png"],"skills":[{"id":"route-optimizer-traffic","name":"Traffic-Aware Route Optimizer","description":"Calculates the optimal driving route between two or more locations, taking into account real-time traffic conditions, road closures, and user preferences (e.g., avoid tolls, prefer highways).","tags":["maps","routing","navigation","directions","traffic"],"examples":["Plan a route from \u00271600 Amphitheatre Parkway, Mountain View, CA\u0027 to \u0027San Francisco International Airport\u0027 avoiding tolls.","{\"origin\": {\"lat\": 37.422, \"lng\": -122.084}, \"destination\": {\"lat\": 37.7749, \"lng\": -122.4194}, \"preferences\": [\"avoid_ferries\"]}"],"inputModes":["application/json","text/plain"],"outputModes":["application/json","application/vnd.geo+json","text/html"]},{"id":"custom-map-generator","name":"Personalized Map Generator","description":"Creates custom map images or interactive map views based on user-defined points of interest, routes, and style preferences. Can overlay data layers.","tags":["maps","customization","visualization","cartography"],"examples":["Generate a map of my upcoming road trip with all planned stops highlighted.","Show me a map visualizing all coffee shops within a 1-mile radius of my current location."],"inputModes":["application/json"],"outputModes":["image/png","image/jpeg","application/json","text/html"]}],"supportsAuthenticatedExtendedCard":true,"signatures":[{"protected":"eyJhbGciOiJFUzI1NiIsInR5cCI6IkpPU0UiLCJraWQiOiJrZXktMSIsImprdSI6Imh0dHBzOi8vZXhhbXBsZS5jb20vYWdlbnQvandrcy5qc29uIn0","signature":"QFdkNLNszlGj3z3u0YQGt_T9LixY3qtdQpZmsTdDHDe3fXV9y9-B3m2-XgCpzuhiLt8E0tV6HXoZKHv4GtHgKQ"}]}' \
-d 'registrationType=SERVICE' \
-d 'setAsLatest=true'
```
* Response example

```json
{
  "code" : 0,
  "message" : "success",
  "data" : "ok"
}
```

### 5.5. Create AgentCard

#### Description

You can use this API to create an AgentCard hosted on Nacos.

#### Since

`3.1.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/a2a`

#### Request Parameters

| Name                | Type        | Required  | Description                                                                                                              |
|--------------------|-------------|-------|-----------------------------------------------------------------------------------------------------------------|
| `namespaceId`      | `string` | No     | Namespace to which the AgentCard belongs. The default is `public`                                                                                     |
| `agentCard`        | `string` | **Yes** | Complete AgentCard object. For details, see the [standard AgentCard](https://a2a-protocol.org/latest/specification/#55-agentcard-object-structure). |
| `registrationType` | `string` | No     | Default registration type of the AgentCard. Valid values are `URL` and `SERVICE`. If not specified, the `url` is generated based on the default `registrationType` of this AgentCard. The default is `URL`.                   |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description             |
|--------|----------|----------------|
| `data` | `string` | AgentCard publishing result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/a2a' \
-d 'namespaceId=public' \
--data-urlencode 'agentCard={"protocolVersion":"0.2.9","name":"GeoSpatial Route Planner Agent","description":"Provides advanced route planning, traffic analysis, and custom map generation services. This agent can calculate optimal routes, estimate travel times considering real-time traffic, and create personalized maps with points of interest.","url":"https://georoute-agent.example.com/a2a/v1","preferredTransport":"JSONRPC","additionalInterfaces":[{"url":"https://georoute-agent.example.com/a2a/v1","transport":"JSONRPC"},{"url":"https://georoute-agent.example.com/a2a/grpc","transport":"GRPC"},{"url":"https://georoute-agent.example.com/a2a/json","transport":"HTTP+JSON"}],"provider":{"organization":"Example Geo Services Inc.","url":"https://www.examplegeoservices.com"},"iconUrl":"https://georoute-agent.example.com/icon.png","version":"1.2.0","documentationUrl":"https://docs.examplegeoservices.com/georoute-agent/api","capabilities":{"streaming":true,"pushNotifications":true,"stateTransitionHistory":false},"securitySchemes":{"google":{"type":"openIdConnect","openIdConnectUrl":"https://accounts.google.com/.well-known/openid-configuration"}},"security":[{"google":["openid","profile","email"]}],"defaultInputModes":["application/json","text/plain"],"defaultOutputModes":["application/json","image/png"],"skills":[{"id":"route-optimizer-traffic","name":"Traffic-Aware Route Optimizer","description":"Calculates the optimal driving route between two or more locations, taking into account real-time traffic conditions, road closures, and user preferences (e.g., avoid tolls, prefer highways).","tags":["maps","routing","navigation","directions","traffic"],"examples":["Plan a route from \u00271600 Amphitheatre Parkway, Mountain View, CA\u0027 to \u0027San Francisco International Airport\u0027 avoiding tolls.","{\"origin\": {\"lat\": 37.422, \"lng\": -122.084}, \"destination\": {\"lat\": 37.7749, \"lng\": -122.4194}, \"preferences\": [\"avoid_ferries\"]}"],"inputModes":["application/json","text/plain"],"outputModes":["application/json","application/vnd.geo+json","text/html"]},{"id":"custom-map-generator","name":"Personalized Map Generator","description":"Creates custom map images or interactive map views based on user-defined points of interest, routes, and style preferences. Can overlay data layers.","tags":["maps","customization","visualization","cartography"],"examples":["Generate a map of my upcoming road trip with all planned stops highlighted.","Show me a map visualizing all coffee shops within a 1-mile radius of my current location."],"inputModes":["application/json"],"outputModes":["image/png","image/jpeg","application/json","text/html"]}],"supportsAuthenticatedExtendedCard":true,"signatures":[{"protected":"eyJhbGciOiJFUzI1NiIsInR5cCI6IkpPU0UiLCJraWQiOiJrZXktMSIsImprdSI6Imh0dHBzOi8vZXhhbXBsZS5jb20vYWdlbnQvandrcy5qc29uIn0","signature":"QFdkNLNszlGj3z3u0YQGt_T9LixY3qtdQpZmsTdDHDe3fXV9y9-B3m2-XgCpzuhiLt8E0tV6HXoZKHv4GtHgKQ"}]}' \
-d 'registrationType=SERVICE'
```
* Response example

```json
{
  "code" : 0,
  "message" : "success",
  "data" : "ok"
}
```

### 5.6. Delete AgentCard

#### Description

You can use this API to delete an AgentCard hosted on Nacos.

#### Since

`3.1.0`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/a2a`

#### Request Parameters

| Name           | Type     | Required  | Description                          |
|---------------|----------|-------|-----------------------------|
| `namespaceId` | `string` | No     | Namespace to which the AgentCard belongs. The default is `public` |
| `agentName`   | `string` | **Yes** | AgentCard name                |
| `version`     | `string` | No     | AgentCard version number. Returns the latest version details when empty   |

#### Response Data

The response body follows the [Nacos Open API unified response format](../user/overview/api-overview.md#32-http-api-response-format). The table below describes only the response parameters in the `data` field.

| Name    | Type     | Description             |
|--------|----------|----------------|
| `data` | `string` | AgentCard deletion result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/a2a?namespaceId=public&agentName=GeoSpatial+Route+Planner+Agent&version=1.0.0'
```
* Response example

```json
{
  "code" : 0,
  "message" : "success",
  "data" : "ok"
}
```

## 6. Prompt Management

Prompt Management APIs provide draft, publish, online/offline, governance query, version query, and download capabilities for Prompts.

### 6.1. Delete Prompt
#### Description
This interface allows deleting a specific Prompt.

#### Since

`3.2.0`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/prompt`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `boolean` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/prompt?namespaceId=public&promptKey=my-prompt'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```


### 6.2. Update Prompt Biz Tags
#### Description
This interface updates Prompt biz tags.

#### Since

`3.2.1`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/prompt/biz-tags`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `bizTags` | `string` | No | JSON array string of business tags, for example `["tag1","tag2"]`. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/prompt/biz-tags' -d "namespaceId=namespaceId&promptKey=promptKey&bizTags=bizTags"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.3. Update Prompt Description
#### Description
This interface updates the Prompt description.

#### Since

`3.2.1`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/prompt/description`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `description` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/prompt/description' -d "namespaceId=namespaceId&promptKey=promptKey&description=description"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.4. Create Prompt Draft
#### Description
This interface creates a Prompt draft version or forks a draft from an existing version.

#### Since

`3.2.1`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/prompt/draft`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `basedOnVersion` | `string` | No | - |
| `targetVersion` | `string` | No | - |
| `template` | `string` | No | - |
| `variables` | `string` | No | JSON array string of Prompt variables, for example `[{"name":"name"}]`. |
| `commitMsg` | `string` | No | - |
| `description` | `string` | No | - |
| `bizTags` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | New draft version. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/draft' -d "namespaceId=namespaceId&promptKey=promptKey&basedOnVersion=basedOnVersion&targetVersion=targetVersion&template=template&variables=variables&commitMsg=commitMsg&description=description&bizTags=bizTags"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "1.0.0"
}
```


### 6.5. Update Prompt Draft
#### Description
This interface updates the current Prompt draft content.

#### Since

`3.2.1`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/prompt/draft`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `template` | `string` | **Yes** | - |
| `variables` | `string` | No | JSON array string of Prompt variables, for example `[{"name":"name"}]`. |
| `commitMsg` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/prompt/draft' -d "namespaceId=namespaceId&promptKey=promptKey&template=template&variables=variables&commitMsg=commitMsg"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.6. Delete Prompt Draft
#### Description
This interface deletes the current Prompt draft version.

#### Since

`3.2.1`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/prompt/draft`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/prompt/draft?namespaceId=public&promptKey=my-prompt'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.7. Force Publish Prompt Version
#### Description
This interface force-publishes a Prompt version by bypassing pipeline validation.

#### Since

`3.2.1`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/prompt/force-publish`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `version` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/force-publish' -d "namespaceId=public&promptKey=my-prompt&version=1.0.0"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.8. Get Prompt Governance Detail
#### Description
This interface retrieves Prompt metadata, version governance information, and version summaries.

#### Since

`3.2.1`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/prompt/governance`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `PromptMetaInfo` | Prompt governance information. |
| data.schemaVersion | `integer` | - |
| data.promptKey | `string` | - |
| data.description | `string` | - |
| data.bizTags | `array<string>` | - |
| data.bizTagsStr | `string` | - |
| data.latestVersion | `string` | - |
| data.gmtModified | `integer` | - |
| data.editingVersion | `string` | - |
| data.reviewingVersion | `string` | - |
| data.onlineCnt | `integer` | - |
| data.labels | `map<string, string>` | Prompt version labels. |
| data.downloadCount | `integer` | - |
| data.versions | `array<string>` | Prompt version names. |
| data.versionDetails | `array<PromptVersionSummary>` | Prompt version summaries. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/prompt/governance?namespaceId=public&promptKey=my-prompt'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 6.9. Update Prompt Labels
#### Description
This interface updates runtime routing labels of a Prompt.

#### Since

`3.2.1`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/prompt/labels`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `labels` | `string` | **Yes** | JSON object string mapping runtime labels to versions, for example `{"stable":"1.0.0"}`. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/prompt/labels' -d "namespaceId=namespaceId&promptKey=promptKey&labels=labels"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.10. List Prompts
#### Description
This interface allows listing Prompts with pagination.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/prompt/list`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `pageNo` | `integer` | **Yes** | - |
| `pageSize` | `integer` | **Yes** | - |
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | No | - |
| `search` | `string` | No | blur or accurate |
| `bizTags` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `Page<PromptMetaSummary>` | Paginated Prompt results. |
| data.totalCount | `integer` | Total matching record count. |
| data.pageNumber | `integer` | Current page number. |
| data.pagesAvailable | `integer` | Number of available pages. |
| data.pageItems | `array<PromptMetaSummary>` | Prompt summaries on the current page. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/prompt/list?pageNo=1&pageSize=10&namespaceId=public&promptKey=my-prompt&search=blur&bizTags=tag-a'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 6.11. Offline Prompt Version
#### Description
This interface takes a specified Prompt version offline.

#### Since

`3.2.1`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/prompt/offline`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `version` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/offline' -d "namespaceId=namespaceId&promptKey=promptKey&version=version"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.12. Online Prompt Version
#### Description
This interface brings a specified Prompt version online.

#### Since

`3.2.1`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/prompt/online`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `version` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/online' -d "namespaceId=namespaceId&promptKey=promptKey&version=version"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.13. Publish Prompt Version
#### Description
This interface publishes an approved Prompt version.

#### Since

`3.2.1`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/prompt/publish`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `version` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/publish' -d "namespaceId=public&promptKey=my-prompt&version=1.0.0"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.14. Redraft Prompt Version
#### Description
This interface transitions a reviewed Prompt version back to draft.

#### Since

`3.2.2`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/prompt/redraft`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `version` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/redraft' -d "namespaceId=namespaceId&promptKey=promptKey&version=version"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 6.15. Submit Prompt Version
#### Description
This interface submits a Prompt version for pipeline review.

#### Since

`3.2.1`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/prompt/submit`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `version` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Submitted version. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/prompt/submit' -d "namespaceId=namespaceId&promptKey=promptKey&version=version"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "1.0.0"
}
```


### 6.16. Get Prompt Version Detail
#### Description
This interface retrieves details of a specified Prompt version.

#### Since

`3.2.1`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/prompt/version`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `version` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `PromptVersionInfo` | Prompt version details. |
| data.promptKey | `string` | - |
| data.version | `string` | - |
| data.status | `string` | - |
| data.commitMsg | `string` | - |
| data.srcUser | `string` | - |
| data.gmtModified | `integer` | - |
| data.publishPipelineInfo | `string` | - |
| data.downloadCount | `integer` | - |
| data.template | `string` | - |
| data.md5 | `string` | - |
| data.variables | `array<PromptVariable>` | Prompt variable definitions. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/prompt/version?namespaceId=public&promptKey=my-prompt&version=1.0.0'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 6.17. Download Prompt Version
#### Description
This interface downloads a specified Prompt version as a Markdown file.

#### Since

`3.2.2`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/prompt/version/download`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `version` | `string` | No | - |

#### Response Data

On success, the response contains Markdown file bytes with `Content-Type: text/markdown;charset=UTF-8` and `Content-Disposition: attachment`; it is not wrapped in the unified `Result` response format.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/prompt/version/download?namespaceId=public&promptKey=my-prompt&version=1.0.0' --output my-prompt_1.0.0.md
```

* Response example

The downloaded file contains Prompt identity and governance front matter, variable descriptions, and template content.


### 6.18. List Prompt Versions
#### Description
This interface allows listing versions of a specific Prompt with pagination.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/prompt/versions`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `promptKey` | `string` | **Yes** | - |
| `pageNo` | `integer` | **Yes** | - |
| `pageSize` | `integer` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `Page<PromptVersionSummary>` | Paginated Prompt version results. |
| data.totalCount | `integer` | Total number of matching versions. |
| data.pageNumber | `integer` | Current page number. |
| data.pagesAvailable | `integer` | Number of available pages. |
| data.pageItems | `array<PromptVersionSummary>` | Prompt version summaries on this page. |
| data.pageItems[].promptKey | `string` | Prompt key. |
| data.pageItems[].version | `string` | Version name. |
| data.pageItems[].status | `string` | Version status. |
| data.pageItems[].commitMsg | `string` | Commit message. |
| data.pageItems[].srcUser | `string` | User who submitted the version. |
| data.pageItems[].gmtModified | `integer` | Last modification time. |
| data.pageItems[].publishPipelineInfo | `string` | Publishing pipeline information. |
| data.pageItems[].downloadCount | `integer` | Download count. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/prompt/versions?namespaceId=public&promptKey=my-prompt&pageNo=1&pageSize=10'
```

* Response example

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

## 7. Skills Management

Skills Management APIs provide query, draft, publish, online/offline, version management, and ZIP upload capabilities for Skills.

### 7.1. Get Skill Details
#### Description
This interface allows retrieving detailed information of a specific Skill hosted on Nacos.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/skills`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |
| `version` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `SkillMeta` | Skill metadata. |
| data.namespaceId | `string` | Namespace ID. |
| data.name | `string` | Skill name. |
| data.description | `string` | Skill description. |
| data.updateTime | `integer` | Update time. |
| data.owner | `string` | Owner. |
| data.enable | `boolean` | Whether enabled. |
| data.bizTags | `string` | Business tags. |
| data.from | `string` | Source. |
| data.scope | `string` | Visibility scope. |
| data.labels | `map<string, string>` | Runtime labels mapped to versions. |
| data.frontMatter | `map<string, string>` | Front Matter from the display version's SKILL.md. Values use the parser's string representation; `null` when unavailable. |
| data.frontMatterTruncated | `boolean` | Whether custom Front Matter fields were omitted or shortened; `null` when Front Matter is unavailable. |
| data.editingVersion | `string` | Version being edited. |
| data.reviewingVersion | `string` | Version under review. |
| data.onlineCnt | `integer` | Online version count. |
| data.downloadCount | `integer` | Download count. |
| data.versions | `array<SkillVersionSummary>` | Version summaries. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/skills?namespaceId=public&skillName=my-skill&version=1.0.0'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 7.2. Delete Skill
#### Description
This interface allows deleting a Skill hosted on Nacos.

#### Since

`3.2.0`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |
| `version` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/skills?namespaceId=public&skillName=my-skill&version=1.0.0'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.3. Update Skill Business Tags
#### Description
This interface allows updating the business tag list of a skill without changing version status.

#### Since

`3.2.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/biz-tags`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |
| `bizTags` | `string` | **Yes** | JSON array string of business tags, for example `["tag1","tag2"]`. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/skills/biz-tags' -d "namespaceId=public&skillName=my-skill&bizTags=bizTags"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.4. Create Skill Draft Version
#### Description
This interface allows creating a draft version based on an existing version or a brand-new SkillCard.

#### Since

`3.2.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/draft`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | No | - |
| `basedOnVersion` | `string` | No | - |
| `targetVersion` | `string` | No | - |
| `skillCard` | `string` | No | Skill card JSON; required if basedOnVersion is not set |
| `commitMsg` | `string` | No | Commit message for the draft version. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | New draft version. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/draft' -d "namespaceId=public&skillName=my-skill&targetVersion=1.0.0&skillCard={}&commitMsg=initial"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "1.0.0"
}
```


### 7.5. Update Skill Draft Content
#### Description
This interface allows updating the SkillCard content of the current draft version.

#### Since

`3.2.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/draft`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillCard` | `string` | **Yes** | Skill card JSON string containing complete Skill information |
| `setAsLatest` | `boolean` | No | Deprecated compatibility parameter ignored by the server; the server manages the `latest` label. |
| `commitMsg` | `string` | No | Commit message for the draft version. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/skills/draft' -d "namespaceId=public&skillCard={}&commitMsg=update"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.6. Delete Skill Draft Version
#### Description
This interface allows deleting the current draft version of a specified skill.

#### Since

`3.2.0`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/draft`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/skills/draft?namespaceId=public&skillName=my-skill'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.7. Force Publish Skill Version
#### Description
This interface force-publishes a Skill version by bypassing pipeline validation.

#### Since

`3.2.1`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/force-publish`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |
| `version` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/force-publish' -d "namespaceId=public&skillName=my-skill&version=1.0.0"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.8. Update Skill Version Labels
#### Description
This interface allows updating skill version routing labels (e.g. latest label) without changing version status.

#### Since

`3.2.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/labels`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |
| `labels` | `string` | **Yes** | JSON object string mapping runtime labels to versions, for example `{"stable":"1.0.0"}`. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/skills/labels' -d "namespaceId=public&skillName=my-skill&labels=labels"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.9. List Skills
#### Description
This interface allows querying the list of Skills hosted on Nacos.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/skills/list`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | No | - |
| `search` | `string` | No | Search mode: `blur` (fuzzy) or `accurate` (exact). |
| `orderBy` | `string` | No | Sort field and direction. |
| `owner` | `string` | No | Filter by resource owner. |
| `scope` | `string` | No | Filter by visibility scope. |
| `bizTag` | `string` | No | Filter by business tag. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| `data` | `Page<SkillSummary>` | Paginated Skill results. |
| `data.totalCount` | `integer` | Total number of matching records. |
| `data.pageNumber` | `integer` | Current page number. |
| `data.pagesAvailable` | `integer` | Number of available pages. |
| `data.pageItems` | `array<SkillSummary>` | Skill summaries on this page, including name, description, owner, visibility, enablement, version labels, and download count. |
| `data.pageItems[].frontMatter` | `map<string, string>` | Front Matter from the display version's SKILL.md, with string values; `null` when unavailable. |
| `data.pageItems[].frontMatterTruncated` | `boolean` | Whether custom Front Matter fields were omitted or shortened; `null` when unavailable. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/skills/list?pageNo=1&pageSize=10&namespaceId=public&skillName=my-skill&search=blur&orderBy=updateTime'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 7.10. Offline Skill
#### Description
This interface allows executing an offline operation on a specific version or the entire skill, making it not callable.

#### Since

`3.2.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/offline`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |
| `scope` | `string` | No | Use 'skill' for skill-level offline; otherwise version-level |
| `version` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/offline' -d "namespaceId=public&skillName=my-skill&scope=scope&version=version"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.11. Online Skill
#### Description
This interface allows executing an online operation on a specific version or the entire skill, making it callable.

#### Since

`3.2.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/online`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |
| `scope` | `string` | No | Use 'skill' for skill-level online; otherwise version-level |
| `version` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/online' -d "namespaceId=public&skillName=my-skill&scope=scope&version=version"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.12. Publish Skill Version
#### Description
This interface allows publishing an approved skill version.

#### Since

`3.2.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/publish`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |
| `version` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/publish' -d "namespaceId=public&skillName=my-skill&version=1.0.0"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.13. Redraft Skill Version
#### Description
This interface transitions a reviewed Skill version back to draft.

#### Since

`3.2.2`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/redraft`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |
| `version` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/redraft' -d "namespaceId=public&skillName=my-skill&version=version"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.14. Update Skill Visibility Scope
#### Description
This interface allows setting the visibility scope of a skill to PUBLIC or PRIVATE.

#### Since

`3.2.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/scope`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |
| `scope` | `string` | **Yes** | PUBLIC or PRIVATE |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/skills/scope' -d "namespaceId=public&skillName=my-skill&scope=scope"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 7.15. Submit Skill Version for Review
#### Description
This interface allows submitting a skill draft version to the pipeline for review.

#### Since

`3.2.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/submit`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |
| `version` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Submitted version. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/submit' -d "namespaceId=public&skillName=my-skill&version=version"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "1.0.0"
}
```


### 7.16. Upload Skill (ZIP)
#### Description
This interface allows uploading a Skill from a ZIP file.

#### Since

`3.2.0`

#### Request Method

`POST`

Request body type: `multipart/form-data`. Both the body and its `file` field are required. Use `-F` so curl generates the Content-Type boundary automatically.

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/upload`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | Namespace ID; accepted both as a query parameter and as a multipart form field. The default is `public`. |
| `overwrite` | `boolean` | No | Whether to overwrite an existing draft; accepted both as a query parameter and as a multipart form field. The default is `false`. |
| `targetVersion` | `string` | No | Target version after upload; accepted both as a query parameter and as a multipart form field. |
| `commitMsg` | `string` | No | Version commit message; accepted both as a query parameter and as a multipart form field. |
| `uploadAction` | `string` | No | Upload action; accepted both as a query parameter and as a multipart form field. |
| `file` | `file` | **Yes** | Skill ZIP file supplied as a multipart form field. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Upload result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/upload?namespaceId=public&overwrite=false&targetVersion=1.0.0&commitMsg=init&uploadAction=CREATE' -F "file=@/path/to/skill.zip" -F "overwrite=false" -F "namespaceId=public" -F "targetVersion=1.0.0" -F "commitMsg=init" -F "uploadAction=CREATE"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "my-skill"
}
```


### 7.17. Batch Upload Skills
#### Description
This interface uploads multiple Skills from a ZIP file that contains one-level Skill subdirectories.

#### Since

`3.2.2`

#### Request Method

`POST`

Request body type: `multipart/form-data`. Both the body and its `file` field are required. Use `-F` so curl generates the Content-Type boundary automatically.

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/upload/batch`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | Namespace ID; accepted both as a query parameter and as a multipart form field. The default namespace is used when omitted. |
| `overwrite` | `boolean` | No | Whether to overwrite existing drafts; accepted both as a query parameter and as a multipart form field. The default is `false`. |
| `file` | `file` | **Yes** | ZIP file containing multiple Skill subdirectories, supplied as a multipart form field. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `BatchUploadResult` | Batch upload result. |
| data.succeeded | `array<string>` | Names of successfully uploaded Skills. |
| data.failed | `array<FailedItem>` | Items that failed to upload. |
| data.results | `array<BatchUploadItemResult>` | Processing result for each upload item. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/upload/batch?namespaceId=public&overwrite=false' -F "namespaceId=public" -F "overwrite=false" -F "file=@/path/to/skills.zip"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 7.18. Get Skill Version Detail
#### Description
This interface allows querying the detail of a specific Skill version by namespace, skill name, and version number.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/skills/version`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |
| `version` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `Skill` | Skill version content. |
| data.namespaceId | `string` | Namespace ID. |
| data.name | `string` | Skill name. |
| data.description | `string` | Skill description. |
| data.skillMd | `string` | SKILL.md content. |
| data.resource | `map<string, SkillResource>` | Skill resources keyed by resource identifier. |

`SkillResource.metadata` is `map<string, any>`, whose values can be any JSON type. Values of the `resource` map remain the named type `SkillResource`.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/skills/version?namespaceId=public&skillName=my-skill&version=1.0.0'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 7.19. Download Skill Version ZIP
#### Description
This interface allows downloading the ZIP package of a specific Skill version.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/skills/version/download`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `skillName` | `string` | **Yes** | - |
| `version` | `string` | No | - |

#### Response Data

On success, returns a binary ZIP file with media type `application/zip` (`string` with `format: binary`), without a `Result` JSON wrapper.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/skills/version/download?namespaceId=public&skillName=my-skill&version=1.0.0' --output my-skill.zip
```

* Response example

```shell
unzip -l my-skill.zip
```

### 7.20. Precheck Skill Upload

#### Description

This interface validates one or more Skill packages in a ZIP file and reports the upload action required for each package.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `multipart/form-data`. Both the request body and its `file` field are required.

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/skills/upload/precheck`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | Query parameter or multipart field; the default namespace is used when omitted. |
| `file` | `file` | **Yes** | ZIP file containing one or more Skill packages. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| `data` | `array<SkillUploadPrecheckResult>` | Upload precheck result for each Skill package. |

The `SkillUploadPrecheckResult` structure is as follows:

| Name | Type | Description |
|--------|----------|------|
| `namespaceId` | `string` | Target namespace ID. |
| `entryPath` | `string` | Entry path of the Skill package in the ZIP file. |
| `skillName` | `string` | Skill name. |
| `reason` | `string` | Explanation of the precheck decision. |
| `owner` | `string` | Owner of an existing Skill. |
| `maxPublishedVersion` | `string` | Highest currently published version. |
| `parsedVersion` | `string` | Version parsed from the package. |
| `targetVersion` | `string` | Suggested target version for upload. |
| `exists` | `boolean` | Whether the Skill already exists. |
| `editingVersion` | `string` | Version currently being edited. |
| `reviewingVersion` | `string` | Version currently under review. |
| `precheckCode` | `string` | Precheck result code. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/skills/upload/precheck?namespaceId=public' -F 'file=@/path/to/skills.zip'
```

* Response example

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

## 8. AgentSpec Management

AgentSpec Management APIs provide query, draft, publish, online/offline, version management, and ZIP upload capabilities for AgentSpecs.

### 8.1. Get AgentSpec
#### Description
This interface allows getting the latest published version of an AgentSpec by namespace and name.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/agentspecs`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |
| `version` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `AgentSpecMeta` | AgentSpec metadata. |
| data.namespaceId | `string` | - |
| data.name | `string` | - |
| data.description | `string` | - |
| data.updateTime | `integer` | - |
| data.owner | `string` | AgentSpec owner. |
| data.enable | `boolean` | - |
| data.bizTags | `string` | - |
| data.from | `string` | - |
| data.scope | `string` | - |
| data.labels | `map<string, string>` | AgentSpec version labels. |
| data.editingVersion | `string` | - |
| data.reviewingVersion | `string` | - |
| data.onlineCnt | `integer` | - |
| data.downloadCount | `integer` | - |
| data.writable | `boolean` | Whether the current user can modify this AgentSpec. |
| data.versions | `array<AgentSpecVersionSummary>` | AgentSpec version summaries. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agentspecs?namespaceId=public&agentSpecName=my-agent&version=1.0.0'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 8.2. Delete AgentSpec
#### Description
This interface allows deleting an AgentSpec and all its versions by namespace and name.

#### Since

`3.2.0`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/agentspecs?namespaceId=public&agentSpecName=my-agent'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.3. Update AgentSpec Business Tags
#### Description
This interface allows updating the business tag list of an AgentSpec without changing version status.

#### Since

`3.2.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/biz-tags`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |
| `bizTags` | `string` | **Yes** | JSON array string of business tags, for example `["tag1","tag2"]`. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agentspecs/biz-tags' -d "namespaceId=public&agentSpecName=my-agent&bizTags=bizTags"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.4. Create AgentSpec Draft Version
#### Description
This interface allows creating an AgentSpec draft version based on an existing version.

#### Since

`3.2.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/draft`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |
| `basedOnVersion` | `string` | No | - |
| `targetVersion` | `string` | No | Target version for the new draft. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | New draft version. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/draft' -d "namespaceId=public&agentSpecName=my-agent&targetVersion=1.0.0"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "1.0.0"
}
```


### 8.5. Update AgentSpec Draft Content
#### Description
This interface allows updating the card content of the current AgentSpec draft version.

#### Since

`3.2.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/draft`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecCard` | `string` | **Yes** | AgentSpec card JSON string containing complete AgentSpec information |
| `setAsLatest` | `boolean` | No | Deprecated compatibility parameter ignored by the server; the server manages the `latest` label. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agentspecs/draft' -d "namespaceId=public&agentSpecCard={}"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.6. Delete AgentSpec Draft Version
#### Description
This interface allows deleting the current draft version of a specified AgentSpec.

#### Since

`3.2.0`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/draft`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/agentspecs/draft?namespaceId=public&agentSpecName=my-agent'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.7. Force Publish AgentSpec Version
#### Description
This interface force-publishes an AgentSpec version by bypassing pipeline validation.

#### Since

`3.2.1`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/force-publish`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |
| `version` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/force-publish' -d "namespaceId=public&agentSpecName=my-agent&version=1.0.0"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.8. Update AgentSpec Version Labels
#### Description
This interface allows updating AgentSpec version routing labels (e.g. latest label) without changing version status.

#### Since

`3.2.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/labels`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |
| `labels` | `string` | **Yes** | JSON object string mapping runtime labels to versions, for example `{"stable":"1.0.0"}`. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agentspecs/labels' -d "namespaceId=public&agentSpecName=my-agent&labels=labels"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.9. List AgentSpecs
#### Description
This interface allows paginated listing of AgentSpecs by namespace and name.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/list`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | No | - |
| `search` | `string` | No | Search mode: accurate or blur |
| `orderBy` | `string` | No | Sort field and direction. |
| `owner` | `string` | No | Filter by resource owner. |
| `scope` | `string` | No | Filter by visibility scope. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| `data` | `Page<AgentSpecSummary>` | Paginated AgentSpec results. |
| `data.totalCount` | `integer` | Total number of matching records. |
| `data.pageNumber` | `integer` | Current page number. |
| `data.pagesAvailable` | `integer` | Number of available pages. |
| `data.pageItems` | `array<AgentSpecSummary>` | AgentSpec summaries on this page, including name, description, owner, visibility, enablement, version labels, and download count. |
| data.pageItems[].namespaceId | `string` | Namespace ID of the AgentSpec. |
| data.pageItems[].name | `string` | AgentSpec name. |
| data.pageItems[].description | `string` | AgentSpec description. |
| data.pageItems[].updateTime | `integer` | Last update time. |
| data.pageItems[].owner | `string` | AgentSpec owner. |
| data.pageItems[].enable | `boolean` | Whether the AgentSpec is enabled. |
| data.pageItems[].bizTags | `string` | Business tags. |
| data.pageItems[].from | `string` | AgentSpec source. |
| data.pageItems[].scope | `string` | Visibility scope. |
| data.pageItems[].labels | `map<string, string>` | Version labels. |
| data.pageItems[].editingVersion | `string` | Version currently being edited. |
| data.pageItems[].reviewingVersion | `string` | Version currently under review. |
| data.pageItems[].onlineCnt | `integer` | Number of online versions. |
| data.pageItems[].downloadCount | `integer` | Download count. |
| data.pageItems[].writable | `boolean` | Whether the current user can modify the AgentSpec. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agentspecs/list?pageNo=1&pageSize=10&namespaceId=public&agentSpecName=my-agent&search=blur&orderBy=updateTime'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 8.10. Offline AgentSpec
#### Description
This interface allows executing an offline operation on a specific version or the entire AgentSpec, making it not callable.

#### Since

`3.2.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/offline`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |
| `scope` | `string` | No | Use 'agentspec' for agentspec-level offline; otherwise version-level |
| `version` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/offline' -d "namespaceId=public&agentSpecName=my-agent&scope=scope&version=version"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.11. Online AgentSpec
#### Description
This interface allows executing an online operation on a specific version or the entire AgentSpec, making it callable.

#### Since

`3.2.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/online`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |
| `scope` | `string` | No | Use 'agentspec' for agentspec-level online; otherwise version-level |
| `version` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/online' -d "namespaceId=public&agentSpecName=my-agent&scope=scope&version=version"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.12. Publish AgentSpec Version
#### Description
This interface allows publishing an approved AgentSpec version.

#### Since

`3.2.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/publish`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |
| `version` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/publish' -d "namespaceId=public&agentSpecName=my-agent&version=1.0.0"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.13. Redraft AgentSpec Version
#### Description
This interface transitions a reviewed AgentSpec version back to draft.

#### Since

`3.2.2`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/redraft`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |
| `version` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/redraft' -d "namespaceId=public&agentSpecName=my-agent&version=version"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.14. Update AgentSpec Visibility Scope
#### Description
This interface allows setting the visibility scope of an AgentSpec to PUBLIC or PRIVATE.

#### Since

`3.2.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/scope`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |
| `scope` | `string` | **Yes** | PUBLIC or PRIVATE |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Operation result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agentspecs/scope' -d "namespaceId=public&agentSpecName=my-agent&scope=scope"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "ok"
}
```


### 8.15. Submit AgentSpec Version for Review
#### Description
This interface allows submitting an AgentSpec draft version to the pipeline for review.

#### Since

`3.2.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/submit`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |
| `version` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Submitted version. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/submit' -d "namespaceId=public&agentSpecName=my-agent&version=version"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "1.0.0"
}
```


### 8.16. Upload AgentSpec
#### Description
This interface allows uploading a ZIP-packaged AgentSpec; the package is parsed and the AgentSpec is created or updated.

#### Since

`3.2.0`

#### Request Method

`POST`

Request body type: `multipart/form-data`. Both the body and its `file` field are required. Use `-F` so curl generates the Content-Type boundary automatically.

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/upload`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | Namespace ID; accepted both as a query parameter and as a multipart form field. The default is `public`. |
| `overwrite` | `boolean` | No | Whether to overwrite an existing draft; accepted both as a query parameter and as a multipart form field. The default is `false`. |
| `file` | `file` | **Yes** | AgentSpec ZIP file supplied as a multipart form field. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `string` | Upload result. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agentspecs/upload?namespaceId=public&overwrite=false' -F "namespaceId=public" -F "overwrite=false" -F "file=@/path/to/skills.zip"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": "my-agentspec"
}
```


### 8.17. Get AgentSpec Version
#### Description
This interface allows getting a specific version of an AgentSpec by namespace, name, and version.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/agentspecs/version`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `agentSpecName` | `string` | **Yes** | - |
| `version` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `AgentSpec` | AgentSpec version content. |
| data.namespaceId | `string` | Namespace ID. |
| data.name | `string` | AgentSpec name. |
| data.description | `string` | AgentSpec description. |
| data.bizTags | `string` | Business tags. |
| data.content | `string` | AgentSpec content. |
| data.resource | `map<string, AgentSpecResource>` | AgentSpec resources keyed by resource identifier. |

`AgentSpecResource.metadata` is `map<string, any>`, whose values can be any JSON type. Values of the `resource` map remain the named type `AgentSpecResource`.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agentspecs/version?namespaceId=public&agentSpecName=my-agent&version=1.0.0'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

## 9. Pipeline Management

Pipeline Management APIs provide capabilities to query Pipeline execution record lists, details, and instances.

### 9.1. List Pipeline Executions
#### Description
This interface allows paginated listing of Pipeline execution records by resource type, name, namespace, and version.

#### Since

`3.2.1`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/pipelines`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `resourceType` | `string` | **Yes** | - |
| `resourceName` | `string` | No | - |
| `namespaceId` | `string` | No | - |
| `version` | `string` | No | - |
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| `data` | `Page<PipelineExecution>` | Paginated publication pipeline executions. |
| `data.totalCount` | `integer` | Total number of matching records. |
| `data.pageNumber` | `integer` | Current page number. |
| `data.pagesAvailable` | `integer` | Number of available pages. |
| `data.pageItems` | `array<PipelineExecution>` | Executions on this page; see the execution detail API below for fields. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/pipelines?resourceType=skill&resourceName=my-skill&namespaceId=public&version=1.0.0&pageNo=1&pageSize=10'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 9.2. Get Pipeline Execution
#### Description
This interface allows retrieving a Pipeline execution record by pipeline ID.

#### Since

`3.2.1`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/pipelines/detail`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `pipelineId` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| `data` | `PipelineExecution` | Publication pipeline execution details. |
| `data.executionId` | `string` | Execution ID. |
| `data.resourceType` | `string` | AI resource type. |
| `data.resourceName` | `string` | AI resource name. |
| `data.namespaceId` | `string` | Resource namespace. |
| `data.version` | `string` | Submitted resource version. |
| `data.status` | `string` | Execution status: `IN_PROGRESS`, `APPROVED`, or `REJECTED`. |
| `data.pipeline` | `array<PipelineNodeResult>` | Results from each pipeline node. |
| `data.createTime` | `integer` | Creation time. |
| `data.updateTime` | `integer` | Update time. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/pipelines/detail?pipelineId=pipeline-001'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 9.3. List Pipeline Executions
#### Description
This interface allows paginated listing of Pipeline execution records by resource type, name, namespace, and version.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/pipelines/list`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `resourceType` | `string` | **Yes** | - |
| `resourceName` | `string` | No | - |
| `namespaceId` | `string` | No | - |
| `version` | `string` | No | - |
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| `data` | `Page<PipelineExecution>` | Paginated publication pipeline executions. |
| `data.totalCount` | `integer` | Total number of matching records. |
| `data.pageNumber` | `integer` | Current page number. |
| `data.pagesAvailable` | `integer` | Number of available pages. |
| `data.pageItems` | `array<PipelineExecution>` | Executions on this page; see the execution detail API below for fields. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/pipelines/list?resourceType=skill&resourceName=my-skill&namespaceId=public&version=1.0.0&pageNo=1&pageSize=10'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 9.4. Get Pipeline Execution
#### Description
This interface allows retrieving a Pipeline execution record by pipeline ID.

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/pipelines/{pipelineId}`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `pipelineId` | `string` | **Yes** | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| `data` | `PipelineExecution` | Publication pipeline execution details. |
| `data.executionId` | `string` | Execution ID. |
| `data.resourceType` | `string` | AI resource type. |
| `data.resourceName` | `string` | AI resource name. |
| `data.namespaceId` | `string` | Resource namespace. |
| `data.version` | `string` | Submitted resource version. |
| `data.status` | `string` | Execution status: `IN_PROGRESS`, `APPROVED`, or `REJECTED`. |
| `data.pipeline` | `array<PipelineNodeResult>` | Results from each pipeline node. |
| `data.createTime` | `integer` | Creation time. |
| `data.updateTime` | `integer` | Update time. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/pipelines/{pipelineId}'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

## 10. AI Resource Import

AI Resource Import APIs provide query, search, validation, and execution capabilities for external AI resource import sources.

API `sourceId` equals the managed plugin name and is one of `mcp-official`, `mcp-registry-protocol`, `skills-sh`, or `skills-well-known`. The source descriptor field named `pluginName` continues to mean importerType, not sourceId. Next Console retains the existing display names and search-select-validate-import experience for `mcp-official` and `skills-sh`, but presets and cloned endpoints are no longer supported.

### 10.1. Execute AI Resource Import
#### Description
This interface imports selected external AI resources.

#### Since

`3.2.2`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/import/execute`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `resourceType` | `string` | **Yes** | - |
| `sourceId` | `string` | **Yes** | - |
| `selectedItems` | `string` | **Yes** | JSON array string of selected import items, for example `[{"id":"demo"}]`. |
| `overwriteExisting` | `boolean` | No | - |
| `skipInvalid` | `boolean` | No | - |
| `validationToken` | `string` | No | - |
| `options` | `string` | No | JSON object string of import options, for example `{"owner":"alibaba"}`. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `AiResourceImportExecuteResponse` | Import execution result. |
| data.success | `boolean` | Whether execution succeeded. |
| data.totalCount | `integer` | Total number of items. |
| data.successCount | `integer` | Successful item count. |
| data.failedCount | `integer` | Failed item count. |
| data.skippedCount | `integer` | Skipped item count. |
| data.results | `array<AiResourceImportResultItem>` | Execution result for each item. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/import/execute' -d "namespaceId=namespaceId&resourceType=resourceType&sourceId=sourceId&selectedItems=selectedItems&overwriteExisting=overwriteExisting&skipInvalid=skipInvalid&validationToken=validationToken&options=options"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 10.2. Search External AI Resources
#### Description
This interface searches importable external AI resources from a specified source.

#### Since

`3.2.2`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/import/search`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `resourceType` | `string` | **Yes** | - |
| `sourceId` | `string` | **Yes** | - |
| `query` | `string` | No | - |
| `cursor` | `string` | No | - |
| `limit` | `integer` | No | - |
| `options` | `string` | No | JSON object string of import options, for example `{"owner":"alibaba"}`. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `AiResourceImportSearchResponse` | External resource search result. |
| data.sourceId | `string` | Import source ID. |
| data.resourceType | `string` | Resource type. |
| data.nextCursor | `string` | Cursor for the next page. |
| data.hasMore | `boolean` | Whether more results are available. |
| data.items | `array<AiResourceImportCandidateItem>` | Candidate resources. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/import/search' -d "namespaceId=namespaceId&resourceType=resourceType&sourceId=sourceId&query=query&cursor=cursor&limit=limit&options=options"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```


### 10.3. List AI Resource Import Sources
#### Description
This interface lists configured AI resource import sources.

#### Since

`3.2.2`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/import/sources`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `resourceType` | `string` | No | - |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `array<AiResourceImportSourceInfo>` | Available AI resource import sources. |
| data[].sourceId | `string` | Import source ID. |
| data[].displayName | `string` | Display name. |
| data[].description | `string` | Import source description. |
| data[].pluginName | `string` | Import plugin name. |
| data[].resourceTypes | `array<string>` | Supported resource types. |
| data[].enabled | `boolean` | Whether the source is enabled. |
| data[].capabilities | `array<string>` | Supported import capabilities. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/import/sources?resourceType=skill'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": []
}
```


### 10.4. Validate AI Resource Import Items
#### Description
This interface validates selected external AI resources before import.

#### Since

`3.2.2`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/import/validate`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `namespaceId` | `string` | No | - |
| `resourceType` | `string` | **Yes** | - |
| `sourceId` | `string` | **Yes** | - |
| `selectedItems` | `string` | **Yes** | JSON array string of selected import items, for example `[{"id":"demo"}]`. |
| `overwriteExisting` | `boolean` | No | - |
| `options` | `string` | No | JSON object string of import options, for example `{"owner":"alibaba"}`. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `AiResourceImportValidateResponse` | Import validation result. |
| data.sourceId | `string` | Import source ID. |
| data.resourceType | `string` | Resource type. |
| data.validationToken | `string` | Validation token used to execute the import. |
| data.items | `array<AiResourceImportValidationItem>` | Validation result for each item. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/import/validate' -d "namespaceId=namespaceId&resourceType=resourceType&sourceId=sourceId&selectedItems=selectedItems&overwriteExisting=overwriteExisting&options=options"
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

## 11. Copilot

Copilot-related APIs provide configuration retrieval and saving, Prompt debugging and optimization, Skill generation and optimization, and other capabilities. Some APIs return SSE streams.

### 11.1. Get Copilot Configuration

#### Description

Get the current Copilot configuration. The response contains the stored fields, the sanitized model connection list, the effective selection, and the connection currently routed for Copilot. Starting in Nacos 3.4.0, it also reports `writeEnabled`, the serving node's startup setting for configuration writes. Reads and normal Copilot requests are unaffected when writes are disabled.

The stored api key is always masked, and no connection entry contains a credential. Legacy credentials use deployment > stored > `COPILOT_API_KEY`; a clear at the highest declaring source blocks lower sources, and a stored clear cannot erase a deployment key. Without real legacy declarations, no synthetic `LEGACY` connection is returned.

Valid selections in `selectedConnection` and `effectiveSelectedConnection`, and IDs in `activeConnection` and `connections[].name`, use canonical IDs: trim leading and trailing whitespace, lowercase with `Locale.ROOT`, then remove `-` and `_`, leaving only lowercase ASCII letters and digits. A malformed non-blank deployment or stored selection is retained for diagnostics with its source and falls back with a warning, rather than becoming an `Automatic` clear or a routable ID. For example, `Prod-Qwen`, `prod-qwen`, `prod_qwen`, and `prodqwen` all identify `prodqwen`. The shared backend `CopilotConnectionIdUtil` handles normalization; the UI submits the ID returned by the backend, while `displayName` is a separate display label. GET returns a canonicalized stored selection without rewriting the stored document. See [Copilot connection IDs](../copilot/#21-connection-ids).

Runtime status and refresh are per node: saving through one console does not implicitly refresh another. Nodes need matching provider dependencies and configuration, plus aligned storage server, namespace, and permissions. Deleting a deployment setting requires restart before a stored value can take effect; see [Copilot configuration and refresh](../copilot/#4-configuration-precedence-and-refresh).

#### Since

`3.2.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/copilot/config`

#### Request Parameters

None

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `ConsoleCopilotConfig` | Copilot configuration view. |
| data.writeEnabled | `boolean` | Whether the deprecated configuration POST is enabled on this node. Defaults to `false` in 3.4.0; does not indicate caller permissions or whether Copilot can serve requests. |
| data.apiKey | `string` | Masked stored api key; `null` when no key is stored. If writes are enabled, send it unchanged or omit it to keep the stored key. |
| data.model | `string` | Stored model identifier used by the deprecated legacy connection. |
| data.studioUrl | `string` | associated Studio service address. |
| data.studioProject | `string` | associated Studio project identifier. |
| data.selectedConnection | `string` | Canonical ID of a valid stored selection, or the unchanged malformed value for diagnostics. GET does not rewrite the document. `null` means no stored selection. |
| data.effectiveSelectedConnection | `string` | Canonical ID of a valid effective selection, or the unchanged malformed value for diagnostics; may differ from `selectedConnection` when deployment declares a selection. |
| data.selectedConnectionSource | `string` | Where the effective selection comes from: `DEPLOYMENT` when `nacos.copilot.selectedConnection` is declared in the deployment configuration, `STORED` when the stored console value is effective, `NONE` when no selection is configured. A blank deployment value is a clear: no stored selection stays effective, so the source is `NONE`. |
| data.activeConnection | `string` | Canonical ID of the connection currently routed for Copilot; `null` when no connection is usable or when Copilot is disabled by `nacos.copilot.enabled=false`. The connection list is still returned while Copilot is disabled. |
| data.connections | `Array<CopilotConnectionInfo>` | Model connections known to this node. |
| data.connections[].name | `string` | Canonical connection ID containing only lowercase ASCII letters and digits, for example `prodqwen`. |
| data.connections[].providerId | `string` | Model provider identifier. |
| data.connections[].displayName | `string` | Display name of the connection. |
| data.connections[].model | `string` | Model identifier used by the connection. |
| data.connections[].source | `string` | `DEPLOYMENT` for `nacos.copilot.connections.*`, `LEGACY` for the deprecated api key/model connection. |
| data.connections[].enabled | `boolean` | Whether the connection is enabled. |
| data.connections[].configValid | `boolean` | Whether the declaration satisfies the connection contract. Disabled connections, missing credentials, and unreachable providers stay valid. |
| data.connections[].invalidReason | `string` | Diagnostic reason when the declaration is invalid. |
| data.connections[].apiKeyConfigured | `boolean` | Whether the connection carries a credential; the credential itself is never returned. |
| data.connections[].actualSource | `string` | Where the effective credential comes from: `ENVIRONMENT` for the legacy connection using `COPILOT_API_KEY`, `DEPLOYMENT` when the key is declared in the deployment configuration, `CONSOLE` when it comes from the stored console value, or `null` when the connection has no credential. Only the source is exposed, never the value. |

:::note
**Migration note:** Nacos 3.4.0 is the first release to use this response format: `connections[].available` is replaced by `connections[].configValid`, and `connections[].unavailableReason` is replaced by `connections[].invalidReason`. Upgrade the Console UI, API clients, and custom integrations together with the server; an older client that checks `connection.available !== false` treats the missing field as success, even when the server returns `configValid: false`. Use the new fields for configuration diagnostics only, since a valid declaration does not guarantee that a model call will succeed.
:::

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/copilot/config'
```

* Response example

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

An unreadable or invalid stored JSON object returns HTTP 503 / `SERVER_ERROR`, without credential details or fabricated defaults. JSON followed by trailing content is also invalid. When writes are enabled, saving rejects an invalid stored document before writing.

### 11.2. Save Copilot Configuration

#### Description

:::caution
**Deprecated and disabled by default in Nacos 3.4.0.** This API is retained for temporary compatibility only. It will be removed in a future release; the removal version has not been announced. Move model and credential settings to `nacos.copilot.connections.<name>.*`, selection to `nacos.copilot.selectedConnection`, and any Studio settings to `nacos.copilot.studioUrl` and `nacos.copilot.studioProject`.
:::

The boolean `nacos.copilot.console-config-write-enabled` defaults to `false`. For temporary compatibility, set `nacos.copilot.console-config-write-enabled=true` in deployment configuration and restart each Console or merged instance serving this API. The setting is read at startup, not on refresh. See [migration guidance](../copilot/#61-temporary-compatibility-for-console-writes).

When writes are disabled, a valid request that passes authorization returns HTTP 403 with Nacos code `40001` (`API_FUNCTION_DISABLED`) and a message directing callers to deployment configuration. This includes updates that only change `selectedConnection`. No stored or runtime configuration changes. Previously stored settings and credentials are still read under the existing precedence and explicit-clear rules.

When writes are enabled, existing authorization, patch merge, and credential masking rules apply. Only `apiKey`, `model`, `studioUrl`, `studioProject`, and `selectedConnection` are processed; other fields, including `enabled` and `defaultNamespace`, are ignored. Only submitted fields are patched; omitted fields and stored JSON `null` clear declarations are preserved, without backfilling deployment values or defaults. Unrelated patches that omit `selectedConnection` preserve its raw stored declaration rather than rewriting it to the canonical ID returned by GET. The deprecated `apiKey` and `model` can be edited even without a runtime `LEGACY` connection.

The save validates, reads the stored document, persists the patch, then resolves and atomically activates the new snapshot. For an existing document, local and remote saves use its MD5 for a CAS conditional update and re-read/re-apply the patch on conflict. When the document is missing, the first publish uses ordinary create-or-update semantics, with no non-overwrite guarantee for concurrent first publishes. A read failure before persistence rejects the save without writing; a failed persist leaves runtime state unchanged. A runtime activation exception returns HTTP 500 / `SERVER_ERROR` with "stored but not activated" and a sanitized reason: the document is stored, but this node keeps its previous snapshot until another refresh. A rare local read failure after persistence remains a deferred gap, logged without compensation or a new state protocol.

`selectedConnection` is checked only for ID syntax and for naming a connection declared in the table from the most recent configuration refresh. A disabled, invalid, or credential-less connection is accepted; usability is decided when a request is sent. The save persists, then rebuilds and republishes this node's snapshot; it performs no DNS lookup, provider probe, or Studio wait. Adding a stored key for the legacy connection and selecting that connection in the same request is valid when `legacy` is already in the last refreshed table; otherwise select it after the next refresh. Clearing a stored key while keeping the same selection is accepted, and a successful save does not leave the connection in a pending state.

#### Since

`3.2.0`

#### Request Method

`POST`

Request body type: `application/json`; the body is required. Use `-H 'Content-Type: application/json'` in request examples.

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/copilot/config`

#### Request Parameters

| Name | Type | Required | Description |
|--------|------|------|----------|
| `apiKey` | `string` | No | Three-state stored key: omit it or send the masked value to keep the stored key, send a new value to replace it, or send an empty string to clear a stored key and stop the legacy connection from falling back to `COPILOT_API_KEY`. An empty value without a stored key is a no-op. |
| `model` | `string` | No | Model identifier used by the deprecated legacy connection. If omitted, the existing value is retained. |
| `studioUrl` | `string` | No | Associated AgentScope Studio service URL. Omission preserves the stored declaration (or absence), without backfilling defaults. |
| `studioProject` | `string` | No | Associated AgentScope Studio project identifier. Omission preserves the stored declaration (or absence), without backfilling defaults. |
| `selectedConnection` | `string` | No | Connection ID used by routing. Non-blank values are trimmed, then validated to contain only ASCII letters, digits, `-`, and `_`, with at least one letter or digit; lowercase with `Locale.ROOT` and remove `-` and `_` to store the canonical ID. Empty or whitespace-only strings persist a JSON `null` clear declaration for `Automatic`, preserved by unrelated saves. Omission or JSON `null` keeps the stored selection. Deployment selection still takes precedence. Invalid syntax, or a canonicalized ID naming no declared connection, returns HTTP 400; a disabled, invalid, or credential-less connection is accepted. Omitting the field preserves the raw stored selection declaration. |

#### Response Data

| Name | Type | Description |
|--------|----------|------|
| data | `boolean` | whether saving succeeded. |

#### Examples

* Request example (requires the temporary write opt-in)

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/copilot/config' \
  -H 'Content-Type: application/json' \
  -d '{"selectedConnection":"prodqwen","apiKey":"your-api-key","model":"qwen-max","studioUrl":"http://127.0.0.1:8080","studioProject":"NacosCopilot"}'
```

* Response example

```json
{
  "code": 0,
  "message": "success",
  "data": true
}
```

### 11.3. Stream Prompt Debugging

#### Description

You can use this API to stream-debug a Prompt with user input and return model responses as an SSE stream.

#### Since

`3.2.0`

#### Request Method

`POST`

Request body type: `application/json`.

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/copilot/prompt/debug`

#### Request Parameters

| Name       | Type     | Required | Description     |
|-----------|--------|----|----------|
| `userInput` | `string` | No | user input content. |
| `prompt`    | `string` | No | Prompt to debug. |

#### Response Data

None. The response is returned as an SSE stream.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/copilot/prompt/debug' -H 'Content-Type: application/json' -d '{"userInput":"","prompt":""}'
```

* Response example

```json
{}
```

### 11.4. Stream Prompt Optimization

#### Description

You can use this API to stream-optimize a Prompt and return an SSE stream.

#### Since

`3.2.0`

#### Request Method

`POST`

Request body type: `application/json`.

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/copilot/prompt/optimize`

#### Request Parameters

| Name              | Type     | Required | Description        |
|------------------|--------|----|-------------|
| `optimizationGoal` | `string` | No | optimization goal.       |
| `prompt`           | `string` | No | Prompt to optimize. |

#### Response Data

None. The response is returned as an SSE stream.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/copilot/prompt/optimize' -H 'Content-Type: application/json' -d '{"optimizationGoal":"","prompt":""}'
```

* Response example

```json
{}
```

### 11.5. Stream Skill Generation

#### Description

You can use this API to stream-generate a Skill based on background information and return an SSE stream.

#### Since

`3.2.0`

#### Request Method

`POST`

Request body type: `application/json`.

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/copilot/skill/generate`

#### Request Parameters

| Name                | Type     | Required | Description           |
|--------------------|--------|----|----------------|
| `backgroundInfo`     | `string` | No | background information.           |
| `selectedMcpTools`   | `array<map<string, object>>` | No | selected MCP tools.      |
| `conversationHistory` | `ConversationHistory` | No | conversation history.           |

#### Response Data

None. The response is returned as an SSE stream.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/copilot/skill/generate' -H 'Content-Type: application/json' -d '{"backgroundInfo":"","selectedMcpTools":"","conversationHistory":""}'
```

* Response example

```json
{}
```

### 11.6. Stream Skill Optimization

#### Description

You can use this API to stream-optimize a Skill based on a target and conversation history, and return an SSE stream.

#### Since

`3.2.0`

#### Request Method

`POST`

Request body type: `application/json`.

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/copilot/skill/optimize`

#### Request Parameters

| Name                | Type     | Required | Description           |
|--------------------|--------|----|----------------|
| `conversationHistory` | `ConversationHistory` | No | conversation history.           |
| `targetFileName`      | `string` | No | target file name.          |
| `optimizationGoal`    | `string` | No | optimization goal.           |
| `skill`               | `Skill` | No | Skill definition to optimize.   |
| `selectedMcpTools`   | `array<map<string, object>>` | No | selected MCP tools.      |

#### Response Data

None. The response is returned as an SSE stream.

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/copilot/skill/optimize' -H 'Content-Type: application/json' -d '{"conversationHistory":"","targetFileName":"","optimizationGoal":"","skill":"","selectedMcpTools":""}'
```

* Response example

```json
{}
```

## 12. Agent Management

Agent Management APIs provide Agent definition, draft, version lifecycle, runtime endpoint, and paginated query capabilities. Agent names and versions are case-sensitive and kept exactly as supplied. A version uses `MAJOR.MINOR.PATCH[-PRERELEASE]`; `+BUILD` metadata is not accepted.

These Agent Management APIs are the recommended integration path going forward and are planned to gradually replace the existing A2A management APIs. New users and SDKs should prioritize compatibility with the Agent Management APIs instead of adding new dependencies on the legacy A2A APIs. Existing A2A integrations can migrate in line with future release and migration guidance. This describes the evolution of the management APIs and does not mean that the A2A protocol itself is deprecated.

The `AgentProvider` and `AgentVersionDetail` names in this section refer to the **Agent management model**. They are not the same structures as the identically named Swagger schemas used by the A2A registry: this `AgentProvider` uses `name` and `url`, and this `AgentVersionDetail` contains the complete version metadata and call interfaces. The current Swagger output incorrectly resolves both names to the A2A models because the Java types share simple class names; use the structures below for these Agent Management APIs.

Common named type relationships are as follows:

| Type | Structure or key fields |
|------|-------------------------|
| `AgentOverview` | `agent: AgentSummary`, `versionPage: Page<AgentVersionSummary>` |
| `AgentSummary` | `namespaceId`, `agentName`, `displayName`, `description`, `iconUrl`, `provider: AgentProvider`, `tags: array<string>`, `extensions: map<string, any>`, `status`, `owner`, `scope`, `versionInfo: AgentVersionInfo`, `metaVersion`, `createTime`, `updateTime` |
| `AgentProvider` | `name: string`, `url: string` |
| `AgentVersionInfo` | `editingVersion`, `reviewingVersion`, `onlineVersions: array<AgentVersionSummary>`, `labels: map<string, string>`; read the default version from `labels.latest` |
| `AgentVersionSummary` | `version`, `status`, `publishPipelineInfo`, `author`, `changeDescription`, `contentDigest`, `labels: array<string>`, `protocols: array<string>`, `createTime`, `updateTime` |
| `AgentVersionDetail` | Fields from `AgentVersionSummary`, plus `namespaceId`, `agentName`, and `callInterfaces: array<AgentCallInterface>` |
| `ConsoleRuntimeEndpointView` | `runtimeEndpointSnapshot: RuntimeEndpointSnapshot`, `namingServiceRef: NamingServiceRef` |

`AgentCallInterface` and its endpoint sets are:

| Field | Type | Description |
|-------|------|-------------|
| `protocol` | `string` | Protocol token, unique within a version. |
| `protocolVersion` | `string` | Protocol version. |
| `descriptorMediaType` | `string` | Media type of `nativeDescriptor`. |
| `nativeDescriptor` | `object` | Complete protocol-native descriptor. Only this field remains `object` because its shape is protocol-defined. |
| `endpointSourceOrder` | `array<string>` | Endpoint source priority. Elements are `RUNTIME` or `DECLARED` and cannot repeat. |
| `endpointSets` | `array<EndpointSet>` | Endpoint collections grouped by source. |

`EndpointSet` contains `source` (`DECLARED` or `RUNTIME`), `sourceRevision`, `lastUpdatedTime`, and `endpoints: array<Endpoint>`. `Endpoint` contains `uri: string`, `transport: string`, `priority: integer`, `weight: number`, `metadata: map<string, string>`, `enabled: boolean`, `healthy: boolean`, and `bindings: array<RuntimeVersionBinding>`.

Runtime endpoint named types are related as follows:

| Type | Structure or key fields |
|------|-------------------------|
| `RuntimeEndpointSnapshot` | `namespaceId`, `agentName`, optional `version`, `callInterface: AgentCallInterface`; runtime endpoints are in `callInterface.endpointSets[].endpoints[]` |
| `RuntimeVersionBinding` | `runtimeVersion`, `versionRange` |
| `NamingServiceRef` | `namespaceId`, `groupName`, `serviceName` |

Agent resource status is `enable` or `disable`. Agent version status is `draft`, `reviewing`, `reviewed`, `online`, or `offline`. See [AI resource lifecycle](../user/ai/ai-resource-lifecycle.md) for transitions. New resources default to `PUBLIC` under the built-in visibility policy. Updating metadata or versions preserves the current visibility; use the scope API in this chapter to change it.

### 12.1. Get Agent Overview

#### Description

This interface retrieves an Agent definition and a bounded page of its version summaries.

#### Since

`3.3.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/agents`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent; the default namespace is used when omitted. |
| `agentName` | `string` | **Yes** | Agent name. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `AgentOverview` | Agent definition and page of version summaries. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agents?namespaceId=public&agentName=my-agent'
```

* Response example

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

### 12.2. Update Agent

#### Description

This interface replaces the writable fields of an Agent definition.

#### Since

`3.3.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agents`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `displayName` | `string` | No | Agent display name. |
| `description` | `string` | No | Agent description. |
| `iconUrl` | `string` | No | Agent icon URL. |
| `provider` | `string` | No | JSON-encoded `AgentProvider`. |
| `tags` | `string` | No | JSON-encoded array of string tags. |
| `extensions` | `string` | No | JSON-encoded extension object. |
| `status` | `string` | **Yes** | Agent resource status; only `enable` or `disable` is accepted. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `AgentSummary` | Updated Agent definition summary. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agents' -d 'namespaceId=public&agentName=my-agent&displayName=My Agent&status=enable'
```

* Response example

```json
{"code":0,"message":"success","data":{"namespaceId":"public","agentName":"my-agent","displayName":"My Agent","status":"enable"}}
```

### 12.3. Delete Agent

#### Description

This interface deletes an Agent definition and all of its version content.

#### Since

`3.3.0`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agents`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `null` | No business data is returned after deletion. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/agents?namespaceId=public&agentName=my-agent'
```

* Response example

```json
{"code":0,"message":"success","data":null}
```

### 12.4. Create Agent Draft

#### Description

This interface creates an initial or subsequent Agent draft version. The request must contain exactly one of `callInterfaces` and `basedOnVersion`. Because no source version exists when the Agent is first created, the first draft must provide a non-empty `callInterfaces`. Agent metadata can be initialized in that first request only; subsequent draft requests do not accept the metadata fields.

#### Since

`3.3.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agents/draft`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `version` | `string` | **Yes** | New draft version. |
| `displayName` | `string` | No | Agent display name. |
| `description` | `string` | No | Agent description. |
| `iconUrl` | `string` | No | Agent icon URL. |
| `provider` | `string` | No | JSON-encoded `AgentProvider`. |
| `tags` | `string` | No | JSON-encoded array of string tags. |
| `extensions` | `string` | No | JSON-encoded extension object. |
| `callInterfaces` | `string` | No | JSON-encoded non-empty `array<AgentCallInterface>`; mutually exclusive with `basedOnVersion` and required for the first Agent draft. |
| `author` | `string` | No | Draft author. |
| `changeDescription` | `string` | No | Version change description. |
| `basedOnVersion` | `string` | No | Exact existing version used as the draft base; mutually exclusive with `callInterfaces` and invalid for the first Agent draft. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `AgentVersionDetail` | Created Agent draft version details. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/draft' \
  -d 'namespaceId=public' \
  -d 'agentName=my-agent' \
  -d 'version=1.0.0' \
  -d 'displayName=My Agent' \
  -d 'author=nacos' \
  --data-urlencode 'callInterfaces=[{"protocol":"A2A","protocolVersion":"0.3.0","descriptorMediaType":"application/json","nativeDescriptor":{"protocolVersion":"0.3.0","name":"my-agent","description":"Customer support agent","url":"https://agent.example.com/a2a","version":"1.0.0","capabilities":{},"defaultInputModes":["text"],"defaultOutputModes":["text"],"skills":[]},"endpointSourceOrder":["DECLARED"],"endpointSets":[{"source":"DECLARED","endpoints":[{"uri":"https://agent.example.com/a2a","transport":"JSONRPC","priority":0,"weight":1.0}]}]}]'
```

* Response example

```json
{"code":0,"message":"success","data":{"namespaceId":"public","agentName":"my-agent","version":"1.0.0","status":"draft","callInterfaces":[{"protocol":"A2A","protocolVersion":"0.3.0","descriptorMediaType":"application/json","nativeDescriptor":{"protocolVersion":"0.3.0","name":"my-agent","description":"Customer support agent","url":"https://agent.example.com/a2a","version":"1.0.0","capabilities":{},"defaultInputModes":["text"],"defaultOutputModes":["text"],"skills":[]},"endpointSourceOrder":["DECLARED"],"endpointSets":[{"source":"DECLARED","endpoints":[{"uri":"https://agent.example.com/a2a","transport":"JSONRPC","priority":0,"weight":1.0}]}]}],"author":"nacos"}}
```

### 12.5. Update Agent Draft

#### Description

This interface replaces the call interfaces and change description of an Agent draft.

#### Since

`3.3.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agents/draft`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `version` | `string` | **Yes** | Draft version to update. |
| `callInterfaces` | `string` | **Yes** | JSON-encoded `array<AgentCallInterface>`. |
| `changeDescription` | `string` | No | Version change description. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `AgentVersionDetail` | Updated Agent draft version details. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agents/draft' \
  -d 'namespaceId=public' \
  -d 'agentName=my-agent' \
  -d 'version=1.0.0' \
  -d 'changeDescription=update endpoints' \
  --data-urlencode 'callInterfaces=[{"protocol":"A2A","protocolVersion":"0.3.0","descriptorMediaType":"application/json","nativeDescriptor":{"protocolVersion":"0.3.0","name":"my-agent","description":"Customer support agent","url":"https://agent.example.com/a2a","version":"1.0.0","capabilities":{},"defaultInputModes":["text"],"defaultOutputModes":["text"],"skills":[]},"endpointSourceOrder":["DECLARED"],"endpointSets":[{"source":"DECLARED","endpoints":[{"uri":"https://agent.example.com/a2a","transport":"JSONRPC"}]}]}]'
```

* Response example

```json
{"code":0,"message":"success","data":{"namespaceId":"public","agentName":"my-agent","version":"1.0.0","status":"draft","callInterfaces":[{"protocol":"A2A","protocolVersion":"0.3.0","descriptorMediaType":"application/json","nativeDescriptor":{"protocolVersion":"0.3.0","name":"my-agent","description":"Customer support agent","url":"https://agent.example.com/a2a","version":"1.0.0","capabilities":{},"defaultInputModes":["text"],"defaultOutputModes":["text"],"skills":[]},"endpointSourceOrder":["DECLARED"],"endpointSets":[{"source":"DECLARED","endpoints":[{"uri":"https://agent.example.com/a2a","transport":"JSONRPC"}]}]}],"changeDescription":"update endpoints"}}
```

### 12.6. Delete Agent Draft

#### Description

This interface deletes the specified current Agent draft.

#### Since

`3.3.0`

#### Request Method

`DELETE`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agents/draft`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `version` | `string` | **Yes** | Draft version to delete. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `null` | No business data is returned after deletion. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X DELETE 'http://127.0.0.1:8080/v3/console/ai/agents/draft?namespaceId=public&agentName=my-agent&version=1.0.0'
```

* Response example

```json
{"code":0,"message":"success","data":null}
```

### 12.7. Force Publish Agent Version

#### Description

This interface force-publishes a working Agent version by bypassing normal review requirements.

#### Since

`3.3.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agents/force-publish`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `version` | `string` | **Yes** | Version to force publish. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `AgentVersionSummary` | Published version summary; its status is `online`. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/force-publish' -d 'namespaceId=public&agentName=my-agent&version=1.0.0'
```

* Response example

```json
{"code":0,"message":"success","data":{"version":"1.0.0","status":"online","author":"nacos"}}
```

### 12.8. Update Agent Labels

#### Description

This interface replaces custom Agent labels while preserving the service-managed latest label.

#### Since

`3.3.0`

#### Request Method

`PUT`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agents/labels`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `labels` | `string` | **Yes** | JSON-encoded `map<string, string>` from custom label to exact version. The reserved `latest` label cannot be written. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `AgentSummary` | Agent definition summary after the label update. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X PUT 'http://127.0.0.1:8080/v3/console/ai/agents/labels' -d 'namespaceId=public&agentName=my-agent&labels={"stable":"1.0.0"}'
```

* Response example

```json
{"code":0,"message":"success","data":{"namespaceId":"public","agentName":"my-agent","status":"enable","versionInfo":{"labels":{"latest":"1.0.0","stable":"1.0.0"}}}}
```

### 12.9. List Agents

#### Description

This interface filters and pages Agent summaries.

#### Since

`3.3.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/agents/list`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | No | Filter by Agent name. |
| `orderBy` | `string` | No | Sort field; currently only `download_count` is supported. |
| `owner` | `string` | No | Filter by owner. |
| `scope` | `string` | No | Filter by visibility scope; `PUBLIC` or `PRIVATE`, case-insensitive. |
| `bizTag` | `string` | No | Fuzzy filter by business tag. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `Page<AgentSummary>` | Page of Agent summaries whose `pageItems` has type `array<AgentSummary>`. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agents/list?pageNo=1&pageSize=20&namespaceId=public&agentName=my-agent'
```

* Response example

```json
{"code":0,"message":"success","data":{"totalCount":0,"pageNumber":1,"pagesAvailable":0,"pageItems":[]}}
```

### 12.10. Offline Agent Version

#### Description

This interface takes a specified Agent version offline.

#### Since

`3.3.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agents/offline`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `version` | `string` | **Yes** | Version to take offline. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `AgentVersionSummary` | Version summary after the offline operation; its status is `offline`. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/offline' -d 'namespaceId=public&agentName=my-agent&version=1.0.0'
```

* Response example

```json
{"code":0,"message":"success","data":{"version":"1.0.0","status":"offline","author":"nacos"}}
```

### 12.11. Online Agent Version

#### Description

This interface brings a specified Agent version online.

#### Since

`3.3.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agents/online`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `version` | `string` | **Yes** | Version to bring online. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `AgentVersionSummary` | Version summary after the online operation; its status is `online`. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/online' -d 'namespaceId=public&agentName=my-agent&version=1.0.0'
```

* Response example

```json
{"code":0,"message":"success","data":{"version":"1.0.0","status":"online","author":"nacos"}}
```

### 12.12. Publish Agent Version

#### Description

This interface publishes a reviewed Agent version.

#### Since

`3.3.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agents/publish`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `version` | `string` | **Yes** | Version to publish. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `AgentVersionSummary` | Published version summary; its status is `online`. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/publish' -d 'namespaceId=public&agentName=my-agent&version=1.0.0'
```

* Response example

```json
{"code":0,"message":"success","data":{"version":"1.0.0","status":"online","author":"nacos"}}
```

### 12.13. Redraft Agent Version

#### Description

This interface transitions a reviewed Agent version back to draft.

#### Since

`3.3.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agents/redraft`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `version` | `string` | **Yes** | Version to return to draft. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `AgentVersionSummary` | Version summary after redrafting; its status is `draft`. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/redraft' -d 'namespaceId=public&agentName=my-agent&version=1.0.0'
```

* Response example

```json
{"code":0,"message":"success","data":{"version":"1.0.0","status":"draft","author":"nacos"}}
```

### 12.14. Get Agent Runtime Endpoints

#### Description

This interface retrieves the runtime endpoint snapshot and Naming service reference for an Agent protocol.

#### Since

`3.3.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/agents/runtime-endpoints`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `protocol` | `string` | **Yes** | Agent protocol to query. |
| `version` | `string` | No | Exact Agent version filter. When omitted, one effective item per natural endpoint and all of its version bindings are returned for the protocol. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `ConsoleRuntimeEndpointView` | Runtime endpoint snapshot and Naming service reference. `runtimeEndpointSnapshot.callInterface.endpointSets[].endpoints` is empty when there are no instances. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agents/runtime-endpoints?namespaceId=public&agentName=my-agent&protocol=A2A&version=1.0.0'
```

* Response example

```json
{"code":0,"message":"success","data":{"runtimeEndpointSnapshot":{"namespaceId":"public","agentName":"my-agent","version":"1.0.0","callInterface":{"protocol":"A2A","endpointSets":[{"source":"RUNTIME","endpoints":[]}]}},"namingServiceRef":{"namespaceId":"public","groupName":"agent-endpoints","serviceName":"rad-my-agent-A2A"}}}
```

### 12.15. Submit Agent Version

#### Description

This interface submits an Agent draft version for review.

#### Since

`3.3.0`

#### Request Method

`POST`

#### Authorization

A user identity with the corresponding `namespace write` permission is required.

#### Request URL

`/v3/console/ai/agents/submit`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `version` | `string` | **Yes** | Draft version to submit for review. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `AgentVersionSummary` | Submitted version summary; its status is `reviewing`. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/agents/submit' -d 'namespaceId=public&agentName=my-agent&version=1.0.0'
```

* Response example

```json
{"code":0,"message":"success","data":{"version":"1.0.0","status":"reviewing","author":"nacos"}}
```

### 12.16. Get Agent Version

#### Description

This interface retrieves the exact definition of a specified Agent version.

#### Since

`3.3.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/agents/version`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `version` | `string` | **Yes** | Agent version to retrieve. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `AgentVersionDetail` | Agent version details, including the complete `array<AgentCallInterface>`. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agents/version?namespaceId=public&agentName=my-agent&version=1.0.0'
```

* Response example

```json
{"code":0,"message":"success","data":{"namespaceId":"public","agentName":"my-agent","version":"1.0.0","status":"online","callInterfaces":[{"protocol":"A2A","protocolVersion":"0.3.0","descriptorMediaType":"application/json","nativeDescriptor":{"protocolVersion":"0.3.0","name":"my-agent","description":"Customer support agent","url":"https://agent.example.com/a2a","version":"1.0.0","capabilities":{},"defaultInputModes":["text"],"defaultOutputModes":["text"],"skills":[]},"endpointSourceOrder":["DECLARED"],"endpointSets":[{"source":"DECLARED","endpoints":[{"uri":"https://agent.example.com/a2a","transport":"JSONRPC"}]}]}],"author":"nacos","contentDigest":"sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"}}
```

### 12.17. List Agent Versions

#### Description

This interface pages version summaries for a specified Agent.

#### Since

`3.3.0`

#### Request Method

`GET`

#### Authorization

A user identity with the corresponding `namespace read` permission is required.

#### Request URL

`/v3/console/ai/agents/versions`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `pageNo` | `integer` | No | Page number; defaults to `1` and must be positive. |
| `pageSize` | `integer` | No | Items per page; defaults to `100` and must be positive. |
| `namespaceId` | `string` | No | Namespace ID of the Agent. |
| `agentName` | `string` | **Yes** | Agent name. |
| `status` | `string` | No | Filter by version status: `draft`, `reviewing`, `reviewed`, `online`, or `offline`. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `Page<AgentVersionSummary>` | Page of Agent version summaries whose `pageItems` has type `array<AgentVersionSummary>`. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X GET 'http://127.0.0.1:8080/v3/console/ai/agents/versions?pageNo=1&pageSize=20&namespaceId=public&agentName=my-agent&status=online'
```

* Response example

```json
{"code":0,"message":"success","data":{"totalCount":0,"pageNumber":1,"pagesAvailable":0,"pageItems":[]}}
```

### 12.18. Update Agent Visibility Scope

#### Description

Sets Agent visibility to `PUBLIC` or `PRIVATE` without changing versions, labels, owner, or runtime endpoints. `PUBLIC` does not disable API authentication.

#### Since

`3.3.0`

#### Request Method

`PUT`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

Requires user identity with write permission for the corresponding namespace.

#### Request URL

`/v3/console/ai/agents/scope`

#### Request Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `namespaceId` | `string` | No | Namespace ID; defaults to `public`. |
| `agentName` | `string` | **Yes** | Agent name. |
| `scope` | `string` | **Yes** | Visibility scope: `PUBLIC` or `PRIVATE`. |

#### Response Data

| Name | Type | Description |
|------|------|-------------|
| `data` | `string` | `ok` on success. |

#### Examples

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

Agentic Resource Hub supports cross-Namespace sharing and import for Skill, MCP, Agent, Prompt and AgentSpec. Only Skill supports direct cloning. This chapter details Skill; see the [Hub extension API reference](./resource-hub-api.md) for the fixed Console management routes, parameters, responses and reads for the other four types. See [Agentic Resource Hub](../user/ai/resource-hub.md) for usage and configuration.

Only sharing, adjustment, unsharing, takedown, state lookup, import, and direct copy use special management routes. Lists, details, content, and ZIP downloads reuse existing Skill paths with `namespaceId=__nacos_ai_hub__`. There is no separate cross-type list-Hub API or dedicated Client Hub read API; clients call `/v3/client/ai/skills/search` and `/v3/client/ai/skills` with the selected namespace. Query both namespaces separately when combining results. The namespace omission default remains `public`.

### 13.1. Share a Skill

#### Description

Share a specified source Skill version in Hub. The source Skill must be enabled and PUBLIC, and the specified version must be online. The shared version does not follow changes to the `latest` label.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

A user identity with read and write permissions on the source Skill is required.

#### Request URL

`/v3/console/ai/hub/skills/share`

#### Request Parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `sourceNamespaceId` | `string` | **Yes** | Namespace ID of the source Skill. |
| `sourceName` | `string` | **Yes** | Source Skill name. |
| `sourceVersion` | `string` | **Yes** | Online source Skill version; `latest` is not supported. |
| `expectedSourceResourceId` | `integer(int64)` | No | Expected source resource ID; must be positive. Used to verify the source identity. |

#### Response Data

| Name | Type | Description |
|---|---|---|
| `data` | `HubShareResult` | Operation result. |
| `data.hubEntryId` | `string` | Hub entry ID. |
| `data.displayName` | `string` | Display name. |
| `data.sourceNamespaceId` | `string` | Source Namespace ID. |
| `data.sourceResourceId` | `string` | Source Skill resource ID. |
| `data.sourceName` | `string` | Source Skill name. |
| `data.sourceVersionId` | `string` | Source version ID. |
| `data.sourceVersion` | `string` | Source version. |
| `data.metaVersion` | `string` | Metadata version of the share. |
| `data.outcome` | `string` | Outcome: `CREATED`, `ALREADY_SHARED`, or `REACTIVATED`. |
| `data.active` | `boolean` | Whether the share is active. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/hub/skills/share' \
  --data-urlencode 'sourceNamespaceId=public' \
  --data-urlencode 'sourceName=find-skills' \
  --data-urlencode 'sourceVersion=1.0.0'
```

* Response example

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

### 13.2. Adjust a Shared Version

#### Description

Change the shared version of an existing Hub entry. The target version must belong to the same source Skill and meet the sharing requirements.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

A user identity with write permission on the source Skill is required.

#### Request URL

`/v3/console/ai/hub/skills/adjust`

#### Request Parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `hubEntryId` | `integer(int64)` | **Yes** | Hub entry ID; must be positive. |
| `expectedMetaVersion` | `integer(int64)` | **Yes** | Current metadata version of the share; must be positive. |
| `targetVersion` | `string` | **Yes** | Online version to share; `latest` is not supported. |

#### Response Data

| Name | Type | Description |
|---|---|---|
| `data` | `HubShareResult` | Same fields as the Share a Skill response. |
| `data.outcome` | `string` | `ADJUSTED` or `UNCHANGED`. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/hub/skills/adjust' \
  --data-urlencode 'hubEntryId=101' \
  --data-urlencode 'expectedMetaVersion=2' \
  --data-urlencode 'targetVersion=1.1.0'
```

* Response example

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

### 13.3. Unshare a Skill

#### Description

Revoke a Hub share while retaining the source Skill. A share can still be revoked after the source is disabled, made private, or taken offline.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

A user identity with write permission on the source Skill is required.

#### Request URL

`/v3/console/ai/hub/skills/unshare`

#### Request Parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `hubEntryId` | `integer(int64)` | **Yes** | Hub entry ID; must be positive. |
| `expectedMetaVersion` | `integer(int64)` | **Yes** | Current metadata version of the share; must be positive. |

#### Response Data

| Name | Type | Description |
|---|---|---|
| `data` | `HubShareResult` | Same fields as the Share a Skill response. |
| `data.outcome` | `string` | `UNSHARED` or `ALREADY_UNSHARED`. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/hub/skills/unshare' \
  --data-urlencode 'hubEntryId=101' \
  --data-urlencode 'expectedMetaVersion=2'
```

* Response example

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

### 13.4. Force Unshare a Skill

#### Description

Allow an administrator to take down a Hub entry and record the reason.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

A user identity with Console administrator permissions is required.

#### Request URL

`/v3/console/ai/hub/skills/force-unshare`

#### Request Parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `hubEntryId` | `integer(int64)` | **Yes** | Hub entry ID; must be positive. |
| `expectedMetaVersion` | `integer(int64)` | **Yes** | Current metadata version of the share; must be positive. |
| `reason` | `string` | **Yes** | Reason for takedown; must not be blank and must not exceed 512 characters. |

#### Response Data

| Name | Type | Description |
|---|---|---|
| `data` | `HubShareResult` | Same fields as the Share a Skill response. |
| `data.outcome` | `string` | `FORCE_UNSHARED` or `ALREADY_UNSHARED`. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/hub/skills/force-unshare' \
  --data-urlencode 'hubEntryId=101' \
  --data-urlencode 'expectedMetaVersion=2' \
  --data-urlencode 'reason=Withdraw this shared version'
```

* Response example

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

### 13.5. Get Source Skill Share State

#### Description

Get share state by source Namespace and Skill name, including the entry ID and metadata version required for subsequent operations.

#### Since

`3.3.0`

#### Request Method

`GET`

#### Authorization

A user identity with write permission on the source Skill is required.

#### Request URL

`/v3/console/ai/hub/skills/source-share`

#### Request Parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `sourceNamespaceId` | `string` | **Yes** | Namespace ID of the source Skill. |
| `sourceName` | `string` | **Yes** | Source Skill name. |

#### Response Data

| Name | Type | Description |
|---|---|---|
| `data` | `HubSkillShareState` | Share state, or `null` when no share record exists. |
| `data.hubEntryId` | `string` | Hub entry ID. |
| `data.metaVersion` | `string` | Metadata version of the share. |
| `data.sharedVersion` | `string` | Current shared version. |
| `data.active` | `boolean` | Whether the share is active. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" --get 'http://127.0.0.1:8080/v3/console/ai/hub/skills/source-share' \
  --data-urlencode 'sourceNamespaceId=public' \
  --data-urlencode 'sourceName=find-skills'
```

* Response example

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

### 13.6. Get Share Governance State

#### Description

Allow an administrator to get share state by Hub entry ID.

#### Since

`3.3.0`

#### Request Method

`GET`

#### Authorization

A user identity with Console administrator permissions is required.

#### Request URL

`/v3/console/ai/hub/skills/governance-state`

#### Request Parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `hubEntryId` | `integer(int64)` | **Yes** | Hub entry ID; must be positive. |

#### Response Data

| Name | Type | Description |
|---|---|---|
| `data` | `HubSkillShareState` | Operation result. |
| `data.hubEntryId` | `string` | Hub entry ID. |
| `data.metaVersion` | `string` | Metadata version of the share. |
| `data.sharedVersion` | `string` | Current shared version. |
| `data.active` | `boolean` | Whether the share is active. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" --get 'http://127.0.0.1:8080/v3/console/ai/hub/skills/governance-state' \
  --data-urlencode 'hubEntryId=101'
```

* Response example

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

### 13.7. List Shared Skills through the Skill API

Reuse the existing Skill list API with the reserved namespace. Omitted namespace still means `public`; HTTP never combines spaces. Management lists default to shared update time descending; `orderBy=download_count` uses independent Hub downloads descending. Hub ID ascending breaks ties. Filtering and sorting precede pagination. Client search retains popularity ordering.

These shared reads require Hub admission checks. Anonymous access is possible only when the selected auth plugin explicitly enables anonymous AI access and permits this operation; public visibility alone does not bypass authentication.

`GET /v3/console/ai/skills/list`

#### Request Parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `namespaceId` | `string` | **Yes** | `__nacos_ai_hub__`. |
| `skillName` | `string` | No | Display-name filter. |
| `search` | `string` | No | `accurate` for exact name, `blur` for substring matching. |
| `owner` | `string` | No | Existing owner filter. |
| `scope` | `string` | No | Shared entries are `PUBLIC`; `PRIVATE` returns no shared entries. |
| `bizTag` | `string` | No | Existing single substring filter on business tags. |
| `orderBy` | `string` | No | Omit for shared update time; `download_count` for independent Hub downloads. |
| `pageNo` | `integer` | No | Positive page number, default `1`. |
| `pageSize` | `integer` | No | Existing `PageForm` default `100`; shared-list range `1` to `100`. |

#### Response Data

The response remains `Result<Page<SkillSummary>>`: `totalCount`, `pageNumber`, `pagesAvailable`, and `pageItems`. Each shared item has `namespaceId="__nacos_ai_hub__"`, `name` equal to its opaque decimal Hub ID, `hubEntryId` serialized as a string, `discoverySource="HUB"`, `displayName`, `sourceDisplayName`, pinned `version`, `owner`, `description`, `bizTags` as a JSON array string, `updateTime` as share time, and the independent shared `downloadCount`. `enable=true`, `scope="PUBLIC"`, and `writable=false`. Keep identity as namespace plus opaque name; identical display names can belong to different entries. No raw source namespace ID is exposed by the list.

#### Example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" --get 'http://127.0.0.1:8080/v3/console/ai/skills/list' \
  --data-urlencode 'namespaceId=__nacos_ai_hub__' \
  --data-urlencode 'skillName=find' --data-urlencode 'search=blur' \
  --data-urlencode 'bizTag=assistant' --data-urlencode 'pageNo=1' --data-urlencode 'pageSize=20'
```

### 13.8. Get Shared Detail through the Skill API

Reuse the ordinary detail API. Pass the `name` from the shared list as `skillName`; do not use the display name or source name.

`GET /v3/console/ai/skills?namespaceId=__nacos_ai_hub__&skillName=101`

The response is `Result<SkillMeta>` with the shared summary fields above. `versions` contains exactly the pinned shared version: `version`, `status`, `author`, `commitMsg`, share timestamps, and the shared entry's per-version `downloadCount`. `labels` maps label names to that pinned version. `sourceReadable` reports independent source READ permission; `sourceNamespaceId` and `sourceName` are returned only when that permission is granted. `discoverySource` is the discovery marker; the existing `origin` object remains reserved for copy/import provenance.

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

### 13.9. Get Shared Content through the Skill Version API

Use the pinned `version` returned by the shared detail. An explicit mismatching version returns resource-not-found before content is read; there is no fallback to a source latest version. Omitting `version` resolves the currently pinned publication.

`GET /v3/console/ai/skills/version?namespaceId=__nacos_ai_hub__&skillName=101&version=1.0.0`

The response is `Result<Skill>`: `namespaceId` is the shared namespace, `name` is the opaque entry ID, `skillMd` contains the pinned `SKILL.md`, and `resource` maps file paths to ordinary Skill resources (`name`, `type`, `content`). Reading content does not increment download counts.

### 13.10. Download through the Skill Version API

`GET /v3/console/ai/skills/version/download?namespaceId=__nacos_ai_hub__&skillName=101&version=1.0.0`

Use the same opaque ID and pinned version as content reads. The successful HTTP response is raw `application/zip` bytes with `Content-Disposition`, `X-Nacos-Hub-Entry-Id`, and `X-Nacos-Skill-Resolved-Version` headers. It is not a JSON `Result` or Base64 field. The ZIP retains the real Skill directory name. Verify the returned ID and version against the selected detail before saving. One successful transfer increments only the shared entry's aggregate and pinned-version counters; it never reuses or increments the source namespace's counters.

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" --get 'http://127.0.0.1:8080/v3/console/ai/skills/version/download' \
  --data-urlencode 'namespaceId=__nacos_ai_hub__' \
  --data-urlencode 'skillName=101' --data-urlencode 'version=1.0.0' \
  -o find-skills-1.0.0.zip
```

### 13.11. Import a Shared Skill

#### Description

Import an effective Hub version into the target Namespace as an independent Skill draft with provenance. Source Namespace, name and version parameters must be omitted.

If cleanup is incomplete, follow the [retry instructions](./resource-hub-api.md#51-retrying-a-failed-import-or-clone) before reusing the target name.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

A user identity that passes Hub access checks and has write permission on the target Namespace is required.

#### Request URL

`/v3/console/ai/hub/skills/import`

#### Request Parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `hubEntryId` | `integer(int64)` | **Yes** | Hub entry ID; must be positive. |
| `targetNamespaceId` | `string` | **Yes** | Target Namespace ID. |
| `targetName` | `string` | **Yes** | Target Skill name; must not already exist in the target Namespace. |
| `targetVersion` | `string` | No | Target draft version; defaults to `0.0.1`. `latest` is not supported. |

#### Response Data

| Name | Type | Description |
|---|---|---|
| `data` | `HubSkillTransferResult` | Operation result. |
| `data.targetNamespaceId` | `string` | Target Namespace ID. |
| `data.targetName` | `string` | Target Skill name. |
| `data.draftVersion` | `string` | Created draft version. |
| `data.status` | `string` | Version status; always `draft`. |
| `data.origin` | `string` | Origin: `HUB` or `DIRECT_COPY`. |
| `data.targetResourceId` | `string` | Target Skill resource ID. |
| `data.hubEntryId` | `string` | Source Hub entry ID; null for direct copy. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/hub/skills/import' \
  --data-urlencode 'hubEntryId=101' \
  --data-urlencode 'targetNamespaceId=team-b' \
  --data-urlencode 'targetName=find-skills-copy' \
  --data-urlencode 'targetVersion=0.0.1'
```

* Response example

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

### 13.12. Clone a Skill across Namespaces

#### Description

Copy a specified source version into the target Namespace as an independent Skill draft with provenance. The source Skill must be enabled and the version online. This operation remains available when Hub is disabled. `hubEntryId` must be omitted.

If cleanup is incomplete, follow the [retry instructions](./resource-hub-api.md#51-retrying-a-failed-import-or-clone) before reusing the target name.

#### Since

`3.3.0`

#### Request Method

`POST`

Request body type: `application/x-www-form-urlencoded`.

#### Authorization

A user identity with source Skill read and target Namespace write permissions is required, along with source visibility checks.

#### Request URL

`/v3/console/ai/hub/skills/clone`

#### Request Parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `sourceNamespaceId` | `string` | **Yes** | Namespace ID of the source Skill. |
| `sourceName` | `string` | **Yes** | Source Skill name. |
| `sourceVersion` | `string` | **Yes** | Online source Skill version; `latest` is not supported. |
| `targetNamespaceId` | `string` | **Yes** | Target Namespace ID. |
| `targetName` | `string` | **Yes** | Target Skill name; must not already exist in the target Namespace. |
| `targetVersion` | `string` | No | Target draft version; defaults to `0.0.1`. `latest` is not supported. |

#### Response Data

| Name | Type | Description |
|---|---|---|
| `data` | `HubSkillTransferResult` | Operation result. |
| `data.targetNamespaceId` | `string` | Target Namespace ID. |
| `data.targetName` | `string` | Target Skill name. |
| `data.draftVersion` | `string` | Created draft version. |
| `data.status` | `string` | Version status; always `draft`. |
| `data.origin` | `string` | Origin: `HUB` or `DIRECT_COPY`. |
| `data.targetResourceId` | `string` | Target Skill resource ID. |
| `data.hubEntryId` | `string` | Source Hub entry ID; null for direct copy. |

#### Examples

* Request example

```shell
curl -H "accessToken: ${NACOS_ACCESS_TOKEN}" -X POST 'http://127.0.0.1:8080/v3/console/ai/hub/skills/clone' \
  --data-urlencode 'sourceNamespaceId=public' \
  --data-urlencode 'sourceName=find-skills' \
  --data-urlencode 'sourceVersion=1.0.0' \
  --data-urlencode 'targetNamespaceId=team-b' \
  --data-urlencode 'targetName=find-skills-copy' \
  --data-urlencode 'targetVersion=0.0.1'
```

* Response example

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
