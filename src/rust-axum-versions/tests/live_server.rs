//! Runs the app on a free loopback port and calls it over real HTTP.
//! Covers REQ-001 AC-1 to AC-3, REQ-002 AC-1 to AC-3, REQ-003 AC-2, and NFR-001.

use std::{net::SocketAddr, time::Instant};

use rust_axum_versions::{AppState, DEFAULT_ADDR, listen_addr, serve, users::SeedUserService};
use serde_json::{Value, json};
use tokio::{
    io::{AsyncReadExt, AsyncWriteExt},
    net::{TcpListener, TcpStream},
};

async fn start() -> SocketAddr {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(serve(listener, AppState::new(SeedUserService)));
    addr
}

/// Sends one HTTP/1.1 GET and returns the status and the JSON body, or `Null` when the body is empty.
async fn http_get(addr: SocketAddr, path: &str) -> (u16, Value) {
    let mut stream = TcpStream::connect(addr).await.unwrap();
    let request = format!("GET {path} HTTP/1.1\r\nHost: {addr}\r\nConnection: close\r\n\r\n");
    stream.write_all(request.as_bytes()).await.unwrap();
    let mut raw = String::new();
    stream.read_to_string(&mut raw).await.unwrap();
    let (head, body) = raw.split_once("\r\n\r\n").expect("a header block");
    let status = head.split(' ').nth(1).unwrap().parse().unwrap();
    let body = if body.is_empty() {
        Value::Null
    } else {
        serde_json::from_str(body).unwrap()
    };
    (status, body)
}

/// Sends one HTTP/1.1 GET and returns the lower-case header block.
async fn http_head_block(addr: SocketAddr, path: &str) -> String {
    let mut stream = TcpStream::connect(addr).await.unwrap();
    let request = format!("GET {path} HTTP/1.1\r\nHost: {addr}\r\nConnection: close\r\n\r\n");
    stream.write_all(request.as_bytes()).await.unwrap();
    let mut raw = String::new();
    stream.read_to_string(&mut raw).await.unwrap();
    raw.split_once("\r\n\r\n")
        .expect("a header block")
        .0
        .to_lowercase()
}

#[tokio::test(flavor = "multi_thread")]
async fn retirement_headers_reach_the_client() {
    // Covers REQ-001 AC-1 to AC-3 over TCP.
    let addr = start().await;
    for path in [
        "/api/v1/users/1",
        "/api/v1/users/999",
        "/api/v1/users/abc",
        "/api/v1/nothing",
    ] {
        let head = http_head_block(addr, path).await;
        assert!(head.contains("\r\ndeprecation: @1796083200"), "{path}");
        assert!(
            head.contains("\r\nsunset: wed, 30 jun 2027 23:59:59 gmt"),
            "{path}"
        );
    }
    for path in ["/api/v2/users/1", "/api/v9/users/1"] {
        let head = http_head_block(addr, path).await;
        assert!(!head.contains("deprecation:"), "{path}");
        assert!(!head.contains("sunset:"), "{path}");
    }
}

#[tokio::test(flavor = "multi_thread")]
async fn contract_holds_over_real_http() {
    let addr = start().await;
    let not_found = json!({"error": {"code": "USER_NOT_FOUND", "message": "No user has id 999."}});
    let invalid =
        json!({"error": {"code": "INVALID_ID", "message": "The id \"abc\" is not an integer."}});
    let cases = [
        (
            "/api/v1/users/1",
            200,
            json!({"id": 1, "name": "Ada Lovelace"}),
        ),
        (
            "/api/v2/users/2",
            200,
            json!({"id": 2, "givenName": "Alan", "familyName": "Turing"}),
        ),
        ("/api/v1/users/999", 404, not_found.clone()),
        ("/api/v2/users/999", 404, not_found),
        ("/api/v1/users/abc", 400, invalid.clone()),
        ("/api/v2/users/abc", 400, invalid),
        ("/api/v9/users/1", 404, Value::Null),
    ];
    for (path, status, body) in cases {
        assert_eq!(http_get(addr, path).await, (status, body), "{path}");
    }
}

#[tokio::test(flavor = "multi_thread")]
async fn p95_latency_is_under_50_milliseconds() {
    let addr = start().await;
    let mut millis: Vec<f64> = Vec::with_capacity(100);
    for i in 0..100 {
        let path = if i % 2 == 0 {
            "/api/v1/users/1"
        } else {
            "/api/v2/users/1"
        };
        let started = Instant::now();
        assert_eq!(http_get(addr, path).await.0, 200);
        millis.push(started.elapsed().as_secs_f64() * 1000.0);
    }
    millis.sort_by(f64::total_cmp);
    let p95 = millis[94];
    assert!(p95 < 50.0, "p95 {p95:.2} ms");
}

#[test]
fn binds_loopback_unless_addr_is_set() {
    assert_eq!(listen_addr(None), "127.0.0.1:8080");
    assert_eq!(DEFAULT_ADDR, "127.0.0.1:8080");
    assert_eq!(listen_addr(Some("127.0.0.1:9000".into())), "127.0.0.1:9000");
}
