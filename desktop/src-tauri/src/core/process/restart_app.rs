use std::{
    io,
    os::unix::process::CommandExt,
    path::{Path, PathBuf},
    process::{self, Command, Stdio},
};

use tauri::{AppHandle, Manager, process::current_binary};

const OPEN_WHEN_CLOSED: &str = r#"tries=0
while kill -0 "$1" 2>/dev/null && [ "$tries" -lt 100 ]; do
  sleep 0.1
  tries=$((tries + 1))
done
exec /usr/bin/open -n "$2""#;

pub fn restart_app(app: &AppHandle) {
    let Some(bundle) = app_bundle(app) else {
        app.restart()
    };
    match open_when_closed(&bundle) {
        Ok(()) => app.exit(0),
        Err(error) => {
            log::error!("{error}");
            app.restart()
        }
    }
}

fn app_bundle(app: &AppHandle) -> Option<PathBuf> {
    let binary = current_binary(&app.env()).ok()?;
    let bundle = binary.ancestors().nth(3)?;
    let is_bundle = bundle
        .extension()
        .is_some_and(|extension| extension == "app");
    is_bundle.then(|| bundle.to_path_buf())
}

fn open_when_closed(bundle: &Path) -> io::Result<()> {
    Command::new("/bin/sh")
        .arg("-c")
        .arg(OPEN_WHEN_CLOSED)
        .arg("sh")
        .arg(process::id().to_string())
        .arg(bundle)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .process_group(0)
        .spawn()
        .map(drop)
}
