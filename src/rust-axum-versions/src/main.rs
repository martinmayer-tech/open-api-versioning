//! Serves the app on `127.0.0.1:8080`, or on the loopback address in `ADDR`.

use std::process::ExitCode;

use rust_axum_versions::{AppState, check_addr, listen_addr, serve, users::SeedUserService};

#[tokio::main]
async fn main() -> ExitCode {
    let addr = match check_addr(&listen_addr(std::env::var("ADDR").ok())) {
        Ok(addr) => addr,
        Err(reason) => {
            eprintln!("{reason}. The prototype serves loopback only (ADR-0029).");
            return ExitCode::from(2);
        }
    };
    let listener = match tokio::net::TcpListener::bind(addr).await {
        Ok(listener) => listener,
        Err(error) => {
            eprintln!("cannot bind {addr}: {error}");
            return ExitCode::FAILURE;
        }
    };
    match serve(listener, AppState::new(SeedUserService)).await {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("{error}");
            ExitCode::FAILURE
        }
    }
}
