//! Serves the app on `127.0.0.1:8080`, or on the address in `ADDR`.

use rust_axum_versions::{AppState, listen_addr, serve, users::SeedUserService};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let listener = tokio::net::TcpListener::bind(listen_addr(std::env::var("ADDR").ok())).await?;
    serve(listener, AppState::new(SeedUserService)).await
}
