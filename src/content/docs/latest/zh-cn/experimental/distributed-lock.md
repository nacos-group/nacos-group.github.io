---
title: 分布式锁
keywords: [Nacos, 实验性功能, 分布式锁, LockService, 鉴权]
description: 了解 Nacos 分布式锁的实验性定位、使用方式、鉴权要求和能力边界。
sidebar:
    order: 2
---

# 分布式锁

Nacos 分布式锁是 3.x 中的实验性能力。它面向简单、短时的互斥控制，例如避免多个进程同时执行一段轻量级任务。

:::caution
分布式锁当前属于实验性功能。接口、租约语义、鉴权方式、运维能力和 SDK 支持范围都可能调整。若社区反馈较少，后续可能剥离到 `nacos-group` 生态仓库独立维护。
:::

## 适合的场景

- 多个应用实例中，只希望一个实例短时间执行某个任务。
- 控制一次轻量级运维动作，避免重复触发。
- 在测试环境验证 Nacos 锁能力和 SDK 行为。

## 不适合的场景

- 需要强生产级锁服务的关键业务事务。
- 需要 fencing token、owner token 等强所有权语义的场景；当前 `LockInstance` 没有 token 字段，服务端也不签发或校验 fencing token。
- 需要稳定、跨版本兼容的可重入、公平队列或自动续约契约的场景；当前代码已经实现这些能力，但项目规范尚未将它们列为稳定语义，通知与续约也是 best-effort。
- 需要跨语言 SDK、完整管理 API、查询 API 或监听 API 的场景。
- 运行在不可信网络中，并仅依赖锁本身作为安全边界的场景。

## 当前能力边界

| 能力 | 当前状态 |
| --- | --- |
| 锁类型 | 内置支持 `NACOS_LOCK`（`NLock`/`LockService` 默认）、`REENTRANT`、`NON_REENTRANT`（JUC 风格 `NacosLock`）；规范中的基础内置类型为 `NACOS_LOCK`。 |
| 锁标识 | 由 `lockType` 和 `key` 共同确定；鉴权资源名只使用 `key`。 |
| 租约 | 客户端传入租约时长，服务端按当前时间计算过期时间。 |
| 默认租约 | 请求租约为负数时，使用 `nacos.lock.default_expire_time`（默认 `30000` 毫秒）。 |
| 最大租约 | 使用 `nacos.lock.max_expire_time` 限制最大租约时长（默认 `1800000` 毫秒）。 |
| 续约 | 支持 `renew` 续约；仅 JUC 风格 `NacosLock` 通过 watchdog 自动续约（默认每 10 秒一次），`LockService.lock/unLock` 不自动续约；续约失败后 watchdog 停止该 key 的续约（实验性）。 |
| 等待队列 | 服务端使用 FIFO 等待队列，有等待者时新请求不能插队，释放后只通知队首；通知为 best-effort，客户端超时后会重新注册（实验性）。 |
| SDK | 当前主要通过 Java SDK 的 `LockService`，以及实现 `java.util.concurrent.locks.Lock` 的 `NacosLock` 使用；后者按线程持有，不支持 `Condition`。 |
| 管理能力 | 暂不提供完整的查询、监听和运维管理 API。 |
| 鉴权 | 3.3.1 起锁 gRPC 请求默认需要鉴权：资源类型为 `lock`，资源名为锁 key，操作为写；`EXPIRE` 与 `CLEANUP_CONNECTION` 为服务端内部操作，不属于客户端鉴权契约。 |
| 隔离维度 | 锁资源没有命名空间和分组维度；鉴权资源名只使用 key，锁实例身份由 `lockType + key` 共同确定。 |

可重入、FIFO 等待队列和 watchdog 自动续约在当前代码中已有实现和集成测试覆盖，但仍属于实验性语义：可重入按 `owner`（客户端 ID + 线程 ID）判定，不支持跨线程交接；服务端只通知队首 waiter，通知失败后客户端靠超时重注册；watchdog 续约失败后会停止该 key 的续约，租约最终自然过期。

## 鉴权

自 3.3.1 起，锁的 gRPC 请求（ACQUIRE、RELEASE、RENEW、CANCEL_WAIT）会经过身份认证和权限校验。`LockRequestHandler` 声明了 `@Secured(action = WRITE, signType = LOCK)`，鉴权 filter 在业务逻辑执行前完成校验，拒绝时返回 `403`（`NacosException.NO_RIGHT`）。Nacos 3.3 起服务端鉴权默认开启（`nacos.core.auth.enabled` 默认为 `true`），因此在 3.3.1 及之后版本中，没有携带凭据或没有锁权限的客户端会收到 `403` 响应，加锁、解锁、续约、取消等待全部失败。

`EXPIRE` 和 `CLEANUP_CONNECTION` 由服务端内部直接提交到 CP 协议，不属于客户端 gRPC 鉴权契约。

| 项目 | 说明 |
| --- | --- |
| 资源类型 | `lock`（常量 `SignType.LOCK`）。 |
| 资源名 | 锁的 `key`，例如 `order-123`。 |
| 操作 | 写（`w`），四种客户端锁操作都按写权限校验。 |
| 命名空间与分组 | 锁资源模型中没有这两个维度，`LockGrpcResourceParser` 解析时固定为空。 |

默认鉴权实现会先补齐默认命名空间和通配分组，再把锁资源拼成下面的匹配串：

```text
public:*:lock/{lockKey}
```

因此给角色添加锁权限时，资源可以写成：

| 授权范围 | 资源 | 操作 |
| --- | --- | --- |
| 所有锁 key | `*:*:lock/*` | `w` |
| 指定 key | `public:*:lock/order-123` | `w` |

鉴权资源名只使用锁 key，不带 `lockType`、命名空间或分组，所以 `*:*:lock/*` 等价于允许调用方操作集群内的任意锁。多个业务共用同一套 Nacos 时，建议按具体 key 授予权限，而不是一次性放开全部锁。

授权方式：

- 控制台：进入权限控制，为调用方账号所属角色添加权限，资源填写上表中的资源串，动作选择写。
- API：使用默认鉴权实现提供的权限接口。

```bash
curl -X POST "http://127.0.0.1:8848/nacos/v3/auth/permission" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  --data-urlencode "role=lock-client" \
  --data-urlencode "resource=*:*:lock/*" \
  --data-urlencode "action=w"
```

### 客户端凭据

Nacos 3.3 起客户端默认需要身份信息，锁客户端同样适用。使用默认鉴权实现时，配置用户名和密码即可，SDK 会登录、携带 token 并自动刷新：

```java
Properties properties = new Properties();
properties.setProperty("serverAddr", "127.0.0.1:8848");
properties.setProperty("username", System.getenv("NACOS_USERNAME"));
properties.setProperty("password", System.getenv("NACOS_PASSWORD"));
```

也可以使用 RAM（AK/SK）凭据，锁请求会按 `SignType.LOCK` 注入签名头。

### 从 3.0.0 ~ 3.3.0 升级

- 3.3.0 及更早版本的锁请求处理入口没有声明鉴权注解，锁请求不会进入鉴权过滤器。只要能建立 gRPC 连接，任何客户端都可以对任意 key 加锁、解锁、续约、取消等待，也能释放他人持有的锁。
- 升级到 3.3.1 前，先为调用方角色授予锁权限，并确认客户端已经带上凭据，再执行升级。否则升级完成后锁调用会立即变为 `403`。
- 通过关闭鉴权（`nacos.core.auth.enabled=false`）可以退回旧行为，但这会同时放弃配置、服务发现和 AI 资源的鉴权，不建议作为绕过手段。

### 常见错误

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 客户端返回 `403`，日志提示 `authorization failed` | 账号没有锁写权限，或授权资源串与 `public:*:lock/{lockKey}` 不匹配 | 授予 `*:*:lock/*` 或对应 key 的写权限 |
| 客户端返回 `403`，日志提示身份认证失败 | 客户端没有携带用户名密码，或 token 无效 | 补齐凭据，确认账号可以登录服务端 |
| 集群内部分节点成功、部分节点返回 `403` | 节点版本不一致，只有 3.3.1 及之后的节点会校验锁权限 | 先完成集群全量升级到 3.3.1 |

## Java SDK 使用示例

```java
Properties properties = new Properties();
properties.put("serverAddr", "127.0.0.1:8848");
properties.put("username", System.getenv("NACOS_USERNAME"));
properties.put("password", System.getenv("NACOS_PASSWORD"));

LockService lockService = NacosLockFactory.createLockService(properties);
LockInstance lock = NLockFactory.getLock("demo-lock", 5000L);

try {
    if (lockService.lock(lock)) {
        // Execute a short critical section.
    }
} finally {
    lockService.unLock(lock);
}
```

如果需要可重入或 JUC 风格的锁，参见下一节示例。同一个 key 不要混用 JUC 风格 API 与 `LockService.lock/unLock`，否则 watchdog 状态可能不一致。

## 可重入锁与不可重入锁

JUC 风格的 `NacosLock` 实现了 `java.util.concurrent.locks.Lock`，由 `NacosLockService` 创建，位于 `nacos-client` 模块。`getReentrantLock()` 和 `getNonReentrantLock()` 只定义在 `NacosLockService` 上；`NacosLockFactory.createLockService()` 返回的是 `LockService` 接口，拿不到这两个方法，所以下面直接使用 `NacosLockService` 构造函数。

### 可重入锁

同一个线程可以多次加锁，每次加锁都要对应一次解锁；重入计数归零时锁才真正释放：

```java
Properties properties = new Properties();
properties.setProperty("serverAddr", "127.0.0.1:8848");
properties.setProperty("username", System.getenv("NACOS_USERNAME"));
properties.setProperty("password", System.getenv("NACOS_PASSWORD"));

NacosLockService lockService = new NacosLockService(properties);
try {
    Lock lock = lockService.getReentrantLock("order-123");
    lock.lock();
    try {
        // 第一层临界区
        lock.lock();
        try {
            // 同一线程重入，不会阻塞
        } finally {
            lock.unlock();
        }
    } finally {
        lock.unlock();
    }
} finally {
    lockService.shutdown();
}
```

### 不可重入锁

同一线程重复加锁会立即抛出 `IllegalMonitorStateException`，用于尽早暴露重入错误（以下代码复用上面定义的 `properties`）：

```java
NacosLockService lockService = new NacosLockService(properties);
try {
    Lock lock = lockService.getNonReentrantLock("order-124");
    lock.lock();
    try {
        // 这里再次调用 lock.lock() 会抛出 IllegalMonitorStateException
    } finally {
        lock.unlock();
    }
} finally {
    lockService.shutdown();
}
```

`NacosLock` 的重入判定基于 `owner`（客户端 ID + 线程 ID）：只能在获取锁的线程上解锁，不支持跨线程交接，也不支持 `Condition`；watchdog 会为它自动续约。

也可以直接使用 `LockService` + `LockInstance`，通过 `lockType` 选择锁类型。这条路不会使用 watchdog，且不可重入锁的第二次加锁返回 `false` 而不是抛异常：

```java
LockService lockService = NacosLockFactory.createLockService(properties);
LockInstance instance = new LockInstance();
instance.setKey("order-456");
instance.setLockType(LockConstants.REENTRANT_LOCK_TYPE);
instance.setOwner(UUID.randomUUID().toString());
instance.setExpiredTime(30000L);

try {
    if (lockService.lock(instance)) {
        try {
            lockService.lock(instance); // 同一 owner 重入成功
        } finally {
            lockService.unLock(instance);
        }
    }
} finally {
    lockService.shutdown();
}
```

把 `lockType` 换成 `LockConstants.NON_REENTRANT_LOCK_TYPE` 即为不可重入锁。

混合版本集群中，如果服务端不支持分布式锁能力，客户端可能无法成功创建或使用锁。升级和灰度验证时，请先确认所有目标节点都支持该能力。

## 运维建议

- 只在可信内部网络中使用，并控制调用方范围。
- 升级到 3.3.1 前先完成锁权限授权，避免升级后业务加锁全面失败。
- 为锁设置较短租约，避免长时间占用。
- 在业务侧做好失败和超时处理，不要假设加锁一定成功。
- 关注锁相关指标，观察加锁成功率、解锁成功率和存活锁数量。
- 同一个 key 不要混用 `LockService` 的直接加锁和 JUC 风格锁，避免 watchdog 状态不一致。

## 相关文档

- [访问凭据](../manual/user/auth.mdx)
- [鉴权插件](../plugin/auth-plugin.md)
- [Java SDK 使用手册](../manual/user/java-sdk/usage.md)
- [监控手册](../manual/admin/monitor.md)
- [实验性功能概览](./overview.md)
