//! Covers REQ-002 AC-1 to AC-3 of 0000030: the address rule, the host layer, and the connection limits.

use std::{
    net::SocketAddr,
    process::Command,
    time::{Duration, Instant},
};

use rust_axum_versions::{
    AppState, CONNECTION_LIFETIME, MAX_CONNECTIONS, check_addr, is_local_host, serve, serve_with,
    users::SeedUserService,
};
use tokio::{
    io::{AsyncReadExt, AsyncWriteExt},
    net::{TcpListener, TcpStream},
    time::timeout,
};

async fn start() -> SocketAddr {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(serve(listener, AppState::new(SeedUserService)));
    addr
}

/// Sends raw bytes and returns the whole reply.
async fn exchange(addr: SocketAddr, request: &str) -> String {
    let mut stream = TcpStream::connect(addr).await.unwrap();
    stream.write_all(request.as_bytes()).await.unwrap();
    let mut raw = String::new();
    stream.read_to_string(&mut raw).await.unwrap();
    raw
}

fn get_with_host(host: &str) -> String {
    format!("GET /api/v1/users/1 HTTP/1.1\r\nHost: {host}\r\nConnection: close\r\n\r\n")
}

#[tokio::test(flavor = "multi_thread")]
async fn only_a_local_host_gets_through() {
    // Covers REQ-002 AC-1.
    let addr = start().await;
    let port = addr.port();
    for (request, status) in [
        (get_with_host(&format!("127.0.0.1:{port}")), 200),
        (get_with_host("localhost"), 200),
        (get_with_host(&format!("LocalHost:{port}")), 200),
        (get_with_host(&format!("[::1]:{port}")), 200),
        (get_with_host("evil.example"), 400),
        (get_with_host(&format!("evil.example:{port}")), 400),
        (get_with_host("localhost.evil.example"), 400),
        (get_with_host("127.0.0.1.evil.example"), 400),
        (get_with_host("localhost:"), 400),
        (
            "GET /api/v1/users/1 HTTP/1.1\r\nConnection: close\r\n\r\n".to_owned(),
            400,
        ),
        (
            format!(
                "GET /api/v1/users/1 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nHost: evil.example\r\nConnection: close\r\n\r\n"
            ),
            400,
        ),
        (
            format!(
                "GET http://evil.example/api/v1/users/1 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n"
            ),
            400,
        ),
    ] {
        let reply = exchange(addr, &request).await;
        assert!(
            reply.starts_with(&format!("HTTP/1.1 {status}")),
            "{request:?} got {reply:?}"
        );
        let lower = reply.to_lowercase();
        assert!(
            lower.contains("x-content-type-options: nosniff"),
            "{request:?}"
        );
        if status == 400 {
            assert!(!reply.contains("Ada"), "{request:?}");
        }
    }
}

#[test]
fn address_rule_passes_loopback_only() {
    // Covers REQ-002 AC-2.
    for addr in [
        "127.0.0.1:8080",
        "127.0.0.2:8080",
        "[::1]:8080",
        "localhost:8080",
    ] {
        let parsed = check_addr(addr).unwrap_or_else(|e| panic!("{addr}: {e}"));
        assert!(parsed.ip().is_loopback(), "{addr}");
    }
    for addr in [
        "0.0.0.0:8080",
        "[::]:8080",
        "192.168.1.10:8080",
        "example.com:8080",
        "localhost.example.com:8080",
        "127.0.0.1",
        "",
    ] {
        assert!(check_addr(addr).is_err(), "{addr}");
    }
}

#[test]
fn binary_exits_2_on_a_wildcard_addr() {
    // Covers REQ-002 AC-2: the binary refuses before it binds.
    let output = Command::new(env!("CARGO_BIN_EXE_rust-axum-versions"))
        .env("ADDR", "0.0.0.0:18140")
        .output()
        .unwrap();
    assert_eq!(output.status.code(), Some(2));
    let stderr = String::from_utf8_lossy(&output.stderr);
    assert!(
        stderr.contains("ADDR 0.0.0.0:18140 is not a loopback address"),
        "{stderr}"
    );
}

/// Opens a connection, sends `partial`, and returns how long the server took to close it.
async fn time_to_close(addr: SocketAddr, partial: &str) -> Duration {
    let mut stream = TcpStream::connect(addr).await.unwrap();
    stream.write_all(partial.as_bytes()).await.unwrap();
    let started = Instant::now();
    let mut sink = Vec::new();
    timeout(Duration::from_secs(10), stream.read_to_end(&mut sink))
        .await
        .expect("the server closes the connection")
        .ok();
    started.elapsed()
}

#[tokio::test(flavor = "multi_thread")]
async fn slow_clients_lose_the_connection() {
    // Covers REQ-002 AC-3.
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(serve_with(
        listener,
        AppState::new(SeedUserService),
        Duration::from_millis(500),
        MAX_CONNECTIONS,
        CONNECTION_LIFETIME,
    ));
    let partial = time_to_close(addr, "GET /api/v1/users/1 HTTP/1.1\r\nHost: 127.0").await;
    let silent = time_to_close(addr, "").await;
    for waited in [partial, silent] {
        assert!(waited >= Duration::from_millis(300), "{waited:?}");
        assert!(waited < Duration::from_secs(5), "{waited:?}");
    }
}

/// The exact refusal body that every prototype sends for a foreign host.
const REFUSAL: &str =
    r#"{"error":{"code":"HOST_NOT_ALLOWED","message":"The Host header is not a loopback name."}}"#;

/// Asserts the reply is the JSON 400 refusal with `nosniff`.
fn assert_refusal(request: &str, reply: &str) {
    assert!(
        reply.starts_with("HTTP/1.1 400"),
        "{request:?} got {reply:?}"
    );
    let lower = reply.to_lowercase();
    assert!(
        lower.contains("content-type: application/json"),
        "{request:?} got {reply:?}"
    );
    assert!(
        lower.contains("x-content-type-options: nosniff"),
        "{request:?}"
    );
    let body = reply.split_once("\r\n\r\n").map(|(_, body)| body);
    assert_eq!(body, Some(REFUSAL), "{request:?}");
}

#[tokio::test(flavor = "multi_thread")]
async fn a_refusal_carries_the_json_body() {
    // Covers REQ-001 AC-1 and AC-2.
    let addr = start().await;
    for host in [
        "evil.example",
        "localhost:99999",
        "localhost:0",
        "localhost:080",
        "localhost:",
    ] {
        let request = get_with_host(host);
        let reply = exchange(addr, &request).await;
        assert_refusal(&request, &reply);
    }
}

#[tokio::test(flavor = "multi_thread")]
async fn the_port_bounds_get_through() {
    // Covers REQ-001 AC-2.
    let addr = start().await;
    for host in ["localhost:65535", "[::1]:8080", "localhost:1"] {
        let reply = exchange(addr, &get_with_host(host)).await;
        assert!(reply.starts_with("HTTP/1.1 200"), "{host} got {reply:?}");
    }
}

#[tokio::test(flavor = "multi_thread")]
async fn options_star_from_a_foreign_host_is_refused() {
    // Covers REQ-001 AC-3.
    let addr = start().await;
    let request = "OPTIONS * HTTP/1.1\r\nHost: evil.example\r\nConnection: close\r\n\r\n";
    let reply = exchange(addr, request).await;
    assert_refusal(request, &reply);
}

#[test]
fn host_rule_edge_cases() {
    // Covers REQ-001 AC-2.
    for value in [
        "localhost",
        "LOCALHOST",
        "127.0.0.1",
        "[::1]",
        "localhost:1",
        "localhost:65535",
        "127.0.0.1:8080",
        "[::1]:8080",
    ] {
        assert!(is_local_host(value), "{value}");
    }
    for value in [
        "",
        ":",
        ":80",
        "localhost:",
        "localhost:0",
        "localhost:00",
        "localhost:080",
        "localhost:65536",
        "localhost:99999",
        "localhost:123456",
        "localhost:+80",
        "localhost:8a",
        "localhost:80:80",
        "[::1",
        "[::1]:",
        "[::1]80",
        "::1",
        "[::2]",
        "localhost\u{e9}",
        "localhost:\u{0663}",
        "\u{e9}:80",
        "evil.example",
    ] {
        assert!(!is_local_host(value), "{value}");
    }
}
