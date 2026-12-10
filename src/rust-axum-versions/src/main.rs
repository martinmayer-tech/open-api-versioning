//! Serves the app on `127.0.0.1:8080`, or on the address in `ADDR`.

use rust_axum_versions::{AppState, app, users::SeedUserService};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let addr = std::env::var("ADDR").unwrap_or_else(|_| "127.0.0.1:8080".into());
    let listener = tokio::net::TcpListener::bind(&addr).await?;
    eprintln!("rust-axum-versions listening on {}", listener.local_addr()?);
    axum::serve(listener, app(AppState::new(SeedUserService))).await
}
