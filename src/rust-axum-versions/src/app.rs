//! The app: the version trait, the shared state, and the router that nests every version.

use std::{io, net::SocketAddr, sync::Arc, time::Duration};

use axum::{
    Json, Router,
    extract::Request,
    http::{HeaderValue, StatusCode, header::HOST},
    middleware::{self, Next},
    response::{IntoResponse, Response},
};
use hyper::server::conn::http1;
use hyper_util::{
    rt::{TokioIo, TokioTimer},
    service::TowerToHyperService,
};
use serde::Serialize;
use tokio::{net::TcpListener, sync::Semaphore};

use crate::{Retirement, users::UserService};

/// The router state. One service reaches every version handler.
#[derive(Clone)]
pub struct AppState {
    pub users: Arc<dyn UserService>,
}

impl AppState {
    pub fn new(users: impl UserService + 'static) -> Self {
        Self {
            users: Arc::new(users),
        }
    }
}

/// Each `src/versions/vN.rs` file holds a `Version` type that implements this trait.
pub trait ApiVersion {
    /// A retiring version sets its deprecation and sunset times here (ADR-0028).
    const RETIREMENT: Option<Retirement> = None;

    fn routes() -> Router<AppState>;
}

/// Builds the app from every version that `build.rs` found. Every response carries `nosniff`.
pub fn app(state: AppState) -> Router {
    with_nosniff(with_retirements(
        build_app(state, crate::versions::all()),
        crate::versions::retirements(),
    ))
}

/// Sets `X-Content-Type-Options: nosniff` on every response of `router` (ADR-0036).
pub fn with_nosniff(router: Router) -> Router {
    router.layer(middleware::map_response(
        |mut response: Response| async move {
            response.headers_mut().insert(
                "x-content-type-options",
                HeaderValue::from_static("nosniff"),
            );
            response
        },
    ))
}

/// Adds `Deprecation` and `Sunset` to every response under `/api/vN/` for each retiring N.
/// The layer wraps the whole router, so fallback and 405 responses carry the headers too.
pub fn with_retirements(router: Router, retirements: Vec<(u32, Option<Retirement>)>) -> Router {
    let retiring: Arc<Vec<(String, HeaderValue, HeaderValue)>> = Arc::new(
        retirements
            .into_iter()
            .filter_map(|(n, retirement)| retirement.map(|r| (n, r)))
            .map(|(n, r)| {
                (
                    format!("/api/v{n}/"),
                    HeaderValue::from_str(&r.deprecation_header()).expect("an ASCII value"),
                    HeaderValue::from_str(&r.sunset_header()).expect("an ASCII value"),
                )
            })
            .collect(),
    );
    router.layer(middleware::from_fn(move |request: Request, next: Next| {
        let retiring = Arc::clone(&retiring);
        async move {
            let found = retiring
                .iter()
                .find(|(prefix, _, _)| request.uri().path().starts_with(prefix.as_str()))
                .map(|(_, deprecation, sunset)| (deprecation.clone(), sunset.clone()));
            let mut response: Response = next.run(request).await;
            if let Some((deprecation, sunset)) = found {
                response.headers_mut().insert("deprecation", deprecation);
                response.headers_mut().insert("sunset", sunset);
            }
            response
        }
    }))
}

/// Nests each version router under `/api/vN`. Any other path returns 404 with an empty body.
pub fn build_app(state: AppState, versions: Vec<(u32, Router<AppState>)>) -> Router {
    versions
        .into_iter()
        .fold(Router::new(), |router, (n, routes)| {
            router.nest(&format!("/api/v{n}"), routes)
        })
        .fallback(|| async { StatusCode::NOT_FOUND })
        .with_state(state)
}

/// The address the binary binds when `ADDR` is unset: loopback only.
pub const DEFAULT_ADDR: &str = "127.0.0.1:8080";

/// Returns the `ADDR` value, or `DEFAULT_ADDR` when it is unset.
pub fn listen_addr(from_env: Option<String>) -> String {
    from_env.unwrap_or_else(|| DEFAULT_ADDR.into())
}

/// Parses `ADDR` as an IP address and port, with `localhost:N` read as `127.0.0.1:N`.
/// Refuses a host name, a missing port, and any address that is not loopback (ADR-0036).
pub fn check_addr(addr: &str) -> Result<SocketAddr, String> {
    let literal = match addr.strip_prefix("localhost:") {
        Some(port) => format!("127.0.0.1:{port}"),
        None => addr.to_owned(),
    };
    let socket: SocketAddr = literal
        .parse()
        .map_err(|_| format!("ADDR {addr} is not an IP address and port"))?;
    if socket.ip().is_loopback() {
        Ok(socket)
    } else {
        Err(format!("ADDR {addr} is not a loopback address"))
    }
}

/// Whether a `Host` value names `localhost`, `127.0.0.1`, or `[::1]`, with an optional port.
/// A port runs from 1 to 65535 in ASCII digits with no leading zero.
pub fn is_local_host(value: &str) -> bool {
    let (host, port) = match value.rsplit_once(':') {
        Some((host, port)) if !port.contains(']') => (host, Some(port)),
        _ => (value, None),
    };
    let local = ["localhost", "127.0.0.1", "[::1]"]
        .iter()
        .any(|name| host.eq_ignore_ascii_case(name));
    local && port.is_none_or(is_port)
}

/// Whether `port` is a decimal port from 1 to 65535 with no leading zero.
fn is_port(port: &str) -> bool {
    port.bytes().all(|b| b.is_ascii_digit())
        && !port.starts_with('0')
        && port.parse::<u16>().is_ok_and(|n| n > 0)
}

/// The JSON body of the host refusal. It never echoes request data.
#[derive(Serialize)]
struct HostRefusal {
    error: HostRefusalDetail,
}

#[derive(Serialize)]
struct HostRefusalDetail {
    code: &'static str,
    message: &'static str,
}

const HOST_REFUSAL: HostRefusal = HostRefusal {
    error: HostRefusalDetail {
        code: "HOST_NOT_ALLOWED",
        message: "The Host header is not a loopback name.",
    },
};

/// Answers 400 with the `HOST_NOT_ALLOWED` JSON body unless the request holds one local `Host`
/// header, and any absolute-form target names a local host too. That stops a DNS rebinding
/// page (ADR-0036, ADR-0045).
pub fn local_only(router: Router) -> Router {
    router.layer(middleware::from_fn(
        |request: Request, next: Next| async move {
            let mut hosts = request.headers().get_all(HOST).iter();
            let header_ok = match (hosts.next(), hosts.next()) {
                (Some(host), None) => host.to_str().is_ok_and(is_local_host),
                _ => false,
            };
            let target_ok = request
                .uri()
                .authority()
                .is_none_or(|authority| is_local_host(authority.as_str()));
            if header_ok && target_ok {
                next.run(request).await
            } else {
                (StatusCode::BAD_REQUEST, Json(HOST_REFUSAL)).into_response()
            }
        },
    ))
}

/// The time a connection has to send its whole header block (ADR-0036).
pub const HEADER_READ_TIMEOUT: Duration = Duration::from_secs(10);

/// The most connections `serve` holds open at once (ADR-0036).
pub const MAX_CONNECTIONS: usize = 256;

/// The longest a connection stays open, so a client that never reads cannot hold a slot (ADR-0045).
pub const CONNECTION_LIFETIME: Duration = Duration::from_secs(60);

/// Serves the app on `listener` until the process stops.
pub async fn serve(listener: TcpListener, state: AppState) -> io::Result<()> {
    serve_with(
        listener,
        state,
        HEADER_READ_TIMEOUT,
        MAX_CONNECTIONS,
        CONNECTION_LIFETIME,
    )
    .await
}

/// Serves the app with the host layer, a header read timeout, a cap of `max_connections`,
/// and a total `connection_lifetime`. A new connection waits in the listen queue while the cap is full.
pub async fn serve_with(
    listener: TcpListener,
    state: AppState,
    header_read_timeout: Duration,
    max_connections: usize,
    connection_lifetime: Duration,
) -> io::Result<()> {
    eprintln!("rust-axum-versions listening on {}", listener.local_addr()?);
    let router = with_nosniff(local_only(app(state)));
    let permits = Arc::new(Semaphore::new(max_connections));
    loop {
        let permit = Arc::clone(&permits)
            .acquire_owned()
            .await
            .expect("the semaphore stays open");
        let stream = match listener.accept().await {
            Ok((stream, _)) => stream,
            Err(error) => {
                eprintln!("accept failed: {error}");
                tokio::time::sleep(Duration::from_millis(50)).await;
                continue;
            }
        };
        let service = TowerToHyperService::new(router.clone());
        tokio::spawn(async move {
            let connection = http1::Builder::new()
                .timer(TokioTimer::new())
                .header_read_timeout(header_read_timeout)
                .serve_connection(TokioIo::new(stream), service);
            let _ = tokio::time::timeout(connection_lifetime, connection).await;
            drop(permit);
        });
    }
}
