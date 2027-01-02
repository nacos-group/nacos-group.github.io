---
title: Distributed Lock
keywords: [Nacos, Experimental Features, Distributed Lock, LockService, Authentication]
description: Understand the experimental positioning, usage, authentication requirements, and boundary of the Nacos distributed lock.
sidebar:
    order: 2
---

# Distributed Lock

The Nacos distributed lock is an experimental capability in 3.x. It is designed for simple and short mutual exclusion control, such as preventing multiple processes from running a lightweight task at the same time.

:::caution
Distributed Lock is currently experimental. Its APIs, lease semantics, authentication model, operations capabilities, and SDK support may change. If community feedback is limited, it may later be moved to an ecosystem repository under `nacos-group` for separate maintenance.
:::

## Suitable scenarios

- Only one application instance should run a short task at a time.
- A lightweight operation should not be triggered repeatedly.
- You want to validate Nacos lock behavior and SDK behavior in a test environment.

## Unsuitable scenarios

- Critical business transactions that need a strong production-grade lock service.
- Scenarios that require strong ownership semantics such as fencing tokens or owner tokens. `LockInstance` has no token field, and the server neither issues nor validates fencing tokens.
- Scenarios that require stable, cross-version contracts for reentrancy, fair queues, or automatic renewal. These capabilities are implemented in the current code, but the project spec does not yet promise stable semantics for them, and notifications and renewals are best-effort.
- Scenarios that require multi-language SDKs, complete management APIs, query APIs, or watch APIs.
- Untrusted networks where the lock itself is the only security boundary.

## Current boundary

| Capability | Current state |
| --- | --- |
| Lock type | Built-in support for `NACOS_LOCK` (the default for `NLock`/`LockService`), `REENTRANT`, and `NON_REENTRANT` (JUC-style `NacosLock`); the base built-in type in the spec is `NACOS_LOCK`. |
| Lock identity | Determined by `lockType` and `key`; the authorization resource name uses only `key`. |
| Lease | The client passes a lease duration, and the server calculates the expiration time from the current time. |
| Default lease | When the requested lease is negative, `nacos.lock.default_expire_time` is used (default `30000` ms). |
| Maximum lease | `nacos.lock.max_expire_time` limits the maximum requested lease duration (default `1800000` ms). |
| Renewal | `renew` is supported; only JUC-style `NacosLock` renews automatically through a watchdog (every 10 seconds by default). `LockService.lock/unLock` does not renew automatically, and the watchdog stops renewing a key after a failure (experimental). |
| Wait queue | The server uses a FIFO wait queue: new requests cannot bypass existing waiters, and only the queue head is notified after a release. Notification is best-effort, and clients re-register after a timeout (experimental). |
| SDK | Mainly used through the Java SDK `LockService`, and through `NacosLock` which implements `java.util.concurrent.locks.Lock`; the latter is held per thread and does not support `Condition`. |
| Operations | Complete query, watch, and operations APIs are not provided yet. |
| Authentication | Since 3.3.1, lock gRPC requests require authentication by default: the resource type is `lock`, the resource name is the lock key, and the action is write. `EXPIRE` and `CLEANUP_CONNECTION` are server-internal operations and are not part of the client gRPC auth contract. |
| Isolation dimensions | Lock resources have no namespace or group dimension; the authorization resource name uses only the key, while a lock instance is identified by `lockType + key`. |

Reentrancy, the FIFO wait queue, and watchdog renewal are implemented in the current code and covered by integration tests, but they remain experimental: reentrancy is determined by `owner` (client ID + thread ID) and does not support cross-thread handoff; the server notifies only the queue-head waiter, and clients re-register after a timeout if a notification is lost; the watchdog stops renewing a key after a failed renewal, so the lease eventually expires.

## Authentication

Starting with 3.3.1, lock gRPC requests (ACQUIRE, RELEASE, RENEW, and CANCEL_WAIT) go through identity authentication and permission checks. `LockRequestHandler` declares `@Secured(action = WRITE, signType = LOCK)`, and the auth filter validates the request before any lock business logic runs. Rejected requests return `403` (`NacosException.NO_RIGHT`). Nacos enables server authentication by default since 3.3 (`nacos.core.auth.enabled` defaults to `true`), so on 3.3.1 and later, a client without credentials or without lock permissions receives `403` and every lock operation fails.

`EXPIRE` and `CLEANUP_CONNECTION` are submitted by the server directly to the CP protocol and are not part of the client gRPC auth contract.

| Item | Description |
| --- | --- |
| Resource type | `lock` (`SignType.LOCK`). |
| Resource name | The lock `key`, such as `order-123`. |
| Action | Write (`w`). All four client lock operations are checked as write. |
| Namespace and group | The lock resource model has neither dimension; `LockGrpcResourceParser` parses both as empty. |

The default auth implementation fills in the default namespace and a wildcard group, then joins the lock resource into the following match string:

```text
public:*:lock/{lockKey}
```

Therefore a lock permission for a role can be written as:

| Grant scope | Resource | Action |
| --- | --- | --- |
| All lock keys | `*:*:lock/*` | `w` |
| A specific key | `public:*:lock/order-123` | `w` |

The authorization resource name uses only the lock key, without `lockType`, namespace, or group, so `*:*:lock/*` means the caller may operate on any lock in the cluster. When several businesses share one Nacos deployment, grant permissions per key instead of opening up all locks at once.

Grant the permission in either way:

- Console: open permission management, add a permission to the role assigned to the calling account, use the resource string from the table above, and select write as the action.
- API: call the permission API provided by the default auth implementation.

```bash
curl -X POST "http://127.0.0.1:8848/nacos/v3/auth/permission" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  --data-urlencode "role=lock-client" \
  --data-urlencode "resource=*:*:lock/*" \
  --data-urlencode "action=w"
```

### Client credentials

Nacos 3.3 requires client identity by default, and the lock client follows the same rule. With the default auth implementation, configure a username and password; the SDK logs in, attaches the token, and refreshes it automatically:

```java
Properties properties = new Properties();
properties.setProperty("serverAddr", "127.0.0.1:8848");
properties.setProperty("username", System.getenv("NACOS_USERNAME"));
properties.setProperty("password", System.getenv("NACOS_PASSWORD"));
```

RAM (AK/SK) credentials are also supported. Lock requests then carry the signature header registered for `SignType.LOCK`.

### Upgrading from 3.0.0 ~ 3.3.0

- The lock request handler in 3.3.0 and earlier declared no auth annotation, so lock requests never reached the auth filter. Any client able to open a gRPC connection could acquire, release, renew, or cancel waits on any key, including releasing a lock held by someone else.
- Before upgrading to 3.3.1, grant lock permissions to the caller roles and confirm that clients already send credentials. Otherwise lock calls start returning `403` as soon as the upgrade finishes.
- Disabling authentication (`nacos.core.auth.enabled=false`) restores the old behavior, but it also drops authentication for configuration, service discovery, and AI resources. It is not a recommended workaround.

### Common errors

| Symptom | Cause | Resolution |
| --- | --- | --- |
| Client receives `403` with `authorization failed` in the log | The account has no lock write permission, or the granted resource string does not match `public:*:lock/{lockKey}` | Grant `*:*:lock/*` or write permission on the specific key |
| Client receives `403` with an identity authentication failure in the log | The client sends no username and password, or the token is invalid | Configure credentials and confirm the account can log in to the server |
| Some cluster nodes succeed while others return `403` | Nodes run different versions; only 3.3.1 and later validate lock permissions | Finish the full cluster upgrade to 3.3.1 first |

## Java SDK example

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

For reentrant or JUC-style locks, see the next section. Do not mix this API with `LockService.lock/unLock` on the same key, otherwise the watchdog state may become inconsistent.

## Reentrant and non-reentrant locks

The JUC-style `NacosLock` implements `java.util.concurrent.locks.Lock` and is created by `NacosLockService` in the `nacos-client` module. `getReentrantLock()` and `getNonReentrantLock()` are defined only on `NacosLockService`; `NacosLockFactory.createLockService()` returns the `LockService` interface, which does not expose them. The examples below therefore construct `NacosLockService` directly.

### Reentrant lock

The same thread can acquire the lock multiple times. Each acquisition needs a matching unlock, and the lock is fully released only when the reentrant count drops to zero:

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
        // Outer critical section
        lock.lock();
        try {
            // Reentry from the same thread does not block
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

### Non-reentrant lock

Reacquiring on the same thread throws `IllegalMonitorStateException` immediately, so reentrancy bugs surface early. The following snippets reuse the `properties` defined above:

```java
NacosLockService lockService = new NacosLockService(properties);
try {
    Lock lock = lockService.getNonReentrantLock("order-124");
    lock.lock();
    try {
        // Calling lock.lock() here again throws IllegalMonitorStateException
    } finally {
        lock.unlock();
    }
} finally {
    lockService.shutdown();
}
```

Reentrancy in `NacosLock` is determined by `owner` (client ID + thread ID): the lock can only be unlocked by the thread that acquired it, cross-thread handoff and `Condition` are not supported, and the watchdog renews the lease automatically.

You can also use `LockService` + `LockInstance` and choose the lock type through `lockType`. This path does not use the watchdog, and a second acquisition of a non-reentrant lock returns `false` instead of throwing an exception:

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
            lockService.lock(instance); // Reentry by the same owner succeeds
        } finally {
            lockService.unLock(instance);
        }
    }
} finally {
    lockService.shutdown();
}
```

Use `LockConstants.NON_REENTRANT_LOCK_TYPE` instead for a non-reentrant lock.

In a mixed-version cluster, the client may fail to create or use a lock if some server nodes do not support distributed lock capability. During upgrade or canary rollout, confirm that all target nodes support this capability first.

## Operations suggestions

- Use it only in trusted internal networks, and control which clients can call it.
- Grant lock permissions before upgrading to 3.3.1 so that business lock calls do not all fail after the upgrade.
- Use a short lease duration to avoid long lock occupation.
- Handle failures and timeouts in your business code. Do not assume that acquiring a lock always succeeds.
- Watch lock-related metrics, including lock success, unlock success, and alive lock count.
- Do not mix direct `LockService` locking with JUC-style locks on the same key, to avoid inconsistent watchdog state.

## Related documents

- [Access Credentials](../manual/user/auth.mdx)
- [Auth Plugin](../plugin/auth-plugin.md)
- [Java SDK Usage](../manual/user/java-sdk/usage.md)
- [Monitor Manual](../manual/admin/monitor.md)
- [Experimental Features Overview](./overview.md)
