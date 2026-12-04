use tauri::{
    AppHandle,
    image::Image,
    menu::{Menu, MenuItem, PredefinedMenuItem},
    tray::TrayIconBuilder,
};

use crate::{
    app::{capture_panel::toggle_capture_panel, windows::show_main_window},
    core::errors::app_error::AppResult,
};

const OPEN: &str = "open";
const CAPTURE: &str = "capture";
const QUIT: &str = "quit";

pub fn create_tray(app: &AppHandle) -> AppResult<()> {
    let menu = Menu::with_items(
        app,
        &[
            &MenuItem::with_id(app, OPEN, "Open nx-todo", true, None::<&str>)?,
            &MenuItem::with_id(app, CAPTURE, "New task", true, None::<&str>)?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, QUIT, "Quit", true, None::<&str>)?,
        ],
    )?;
    TrayIconBuilder::new()
        .icon_templated(Image::from_bytes(include_bytes!("../../icons/tray.png"))?)
        .menu(&menu)
        .on_menu_event(|app, event| {
            let outcome = match event.id.as_ref() {
                OPEN => show_main_window(app),
                CAPTURE => toggle_capture_panel(app),
                QUIT => {
                    app.exit(0);
                    Ok(())
                }
                _ => Ok(()),
            };
            if let Err(error) = outcome {
                log::error!("{error}");
            }
        })
        .build(app)?;
    Ok(())
}
