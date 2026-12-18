// Prevents an additional console window on Windows in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{WebviewUrl, WebviewWindowBuilder};

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            WebviewWindowBuilder::new(app, "main", WebviewUrl::default())
                .title("SimpleFOCGenerator")
                .inner_size(1280.0, 900.0)
                .min_inner_size(640.0, 480.0)
                .on_navigation(|url| {
                    let s = url.as_str();
                    let is_app = s.starts_with("tauri://localhost")
                        || s.starts_with("http://tauri.localhost")
                        || s.starts_with("https://tauri.localhost");
                    if is_app {
                        return true;
                    }
                    if s.starts_with("http://") || s.starts_with("https://") {
                        // Open external links (docs, GitHub, PayPal, ...) in the system browser.
                        let _ = tauri_plugin_opener::open_url(s, None::<&str>);
                        return false;
                    }
                    true
                })
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running SimpleFOCGenerator");
}
