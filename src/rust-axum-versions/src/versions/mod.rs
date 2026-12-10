//! The version files. `build.rs` declares one module per `vN.rs` file here and writes `all()`.

include!(concat!(env!("OUT_DIR"), "/versions.rs"));
