//! Covers REQ-003 AC-1 and AC-2: the connection cap, the bind failure, and the default wrapper.

use std::{net::SocketAddr, process::Command, time::Duration};

use rust_axum_versions::{
    AppState, CONNECTION_LIFETIME, HEADER_READ_TIMEOUT, serve, serve_with, users::SeedUserService,
};
use tokio::{
    io::{AsyncReadExt, AsyncWriteExt},
    net::{TcpListener, TcpStream},
    time::timeout,
};

/// Stops the child process on drop, so a failed assertion leaves no server running.
struct ChildGuard(std::process::Child);

impl Drop for ChildGuard {
    fn drop(&mut self) {
        let _ = self.0.kill();
        let _ = self.0.wait();
    }
}

/// The longest any step may wait, so no test can hang.
const BOUND: Duration = Duration::from_secs(5);

const REQUEST: &str =
    "GET /api/v1/users/1 HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n";

/// Connects and sends `bytes`, within `BOUND`.
async fn send(addr: SocketAddr, bytes: &str) -> TcpStream {
    let mut stream = timeout(BOUND, TcpStream::connect(addr))
        .await
        .expect("the connect finishes")
        .unwrap();
    stream.write_all(bytes.as_bytes()).await.unwrap();
    stream
}

/// Reads the first bytes of a reply, or `None` if nothing comes within `wait`.
async fn first_reply(stream: &mut TcpStream, wait: Duration) -> Option<String> {
    let mut buffer = [0u8; 64];
    match timeout(wait, stream.read(&mut buffer)).await {
        Ok(Ok(read)) if read > 0 => Some(String::from_utf8_lossy(&buffer[..read]).into_owned()),
        _ => None,
    }
}

#[tokio::test(flavor = "multi_thread")]
async fn a_full_cap_holds_the_next_connection() {
    // Covers REQ-003 AC-1.
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    let server = tokio::spawn(serve_with(
        listener,
        AppState::new(SeedUserService),
        HEADER_READ_TIMEOUT,
        2,
        CONNECTION_LIFETIME,
    ));
    let first = send(addr, "GET /api/v1/users/1 HTTP/1.1\r\nHost: loc").await;
    let _second = send(addr, "GET /api/v1/users/1 HTTP/1.1\r\nHost: loc").await;
    let mut third = send(addr, REQUEST).await;
    assert_eq!(
        first_reply(&mut third, Duration::from_millis(300)).await,
        None
    );
    drop(first);
    let reply = first_reply(&mut third, BOUND)
        .await
        .expect("a reply after a slot frees");
    assert!(reply.starts_with("HTTP/1.1 200"), "{reply:?}");
    server.abort();
}

#[test]
fn binary_exits_1_on_a_taken_port() {
    // Covers REQ-003 AC-2.
    let taken = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let addr = taken.local_addr().unwrap();
    let output = Command::new(env!("CARGO_BIN_EXE_rust-axum-versions"))
        .env("ADDR", addr.to_string())
        .output()
        .unwrap();
    assert_eq!(output.status.code(), Some(1));
    let stderr = String::from_utf8_lossy(&output.stderr);
    assert!(stderr.contains("cannot bind"), "{stderr}");
}

#[tokio::test(flavor = "multi_thread")]
async fn the_default_wrapper_serves() {
    // Covers REQ-003: `serve` passes the default timeout and cap.
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    let server = tokio::spawn(serve(listener, AppState::new(SeedUserService)));
    let mut stream = send(addr, REQUEST).await;
    let reply = first_reply(&mut stream, BOUND).await.expect("a reply");
    assert!(reply.starts_with("HTTP/1.1 200"), "{reply:?}");
    server.abort();
}

#[tokio::test(flavor = "multi_thread")]
async fn the_binary_serves_on_a_free_loopback_port() {
    // Covers REQ-003: the binary binds, serves, and stops when the test stops it.
    let addr = TcpListener::bind("127.0.0.1:0")
        .await
        .unwrap()
        .local_addr()
        .unwrap();
    let _child = ChildGuard(
        Command::new(env!("CARGO_BIN_EXE_rust-axum-versions"))
            .env("ADDR", addr.to_string())
            .stderr(std::process::Stdio::null())
            .spawn()
            .expect("the binary starts"),
    );
    let mut reply = None;
    for _ in 0..50 {
        if let Ok(Ok(mut stream)) = timeout(BOUND, TcpStream::connect(addr)).await {
            if stream.write_all(REQUEST.as_bytes()).await.is_ok() {
                reply = first_reply(&mut stream, BOUND).await;
            }
            break;
        }
        tokio::time::sleep(Duration::from_millis(100)).await;
    }
    assert!(
        reply
            .expect("the binary answers")
            .starts_with("HTTP/1.1 200")
    );
}

#[tokio::test(flavor = "multi_thread")]
async fn a_held_connection_closes_at_its_lifetime() {
    // Covers REQ-003 AC-1: a connection that never ends frees its slot at the lifetime limit.
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    let server = tokio::spawn(serve_with(
        listener,
        AppState::new(SeedUserService),
        HEADER_READ_TIMEOUT,
        1,
        Duration::from_secs(1),
    ));
    let mut holder = send(
        addr,
        "GET /api/v1/users/1 HTTP/1.1\r\nHost: localhost\r\n\r\n",
    )
    .await;
    assert!(first_reply(&mut holder, BOUND).await.is_some());
    let mut next = send(addr, REQUEST).await;
    let reply = first_reply(&mut next, BOUND)
        .await
        .expect("a reply once the held connection ends");
    assert!(reply.starts_with("HTTP/1.1 200"), "{reply:?}");
    server.abort();
}
