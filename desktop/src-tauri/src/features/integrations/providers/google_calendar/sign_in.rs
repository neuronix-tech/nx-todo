use std::time::Duration;

use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
use sha2::{Digest, Sha256};
use tokio::{
    io::{AsyncReadExt, AsyncWriteExt},
    net::{TcpListener, TcpStream},
    sync::Notify,
    time::timeout,
};
use url::Url;
use uuid::Uuid;

use super::refresh_token::save_refresh_token;
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::resources::services::open_uri::open_uri,
};

const WAIT_LIMIT: Duration = Duration::from_secs(300);
const READ_LIMIT: Duration = Duration::from_secs(10);
const LARGEST_REQUEST: usize = 16 * 1024;

static CANCEL: Notify = Notify::const_new();

enum Answer {
    Code(String),
    Refused,
    Other,
}

pub fn cancel_sign_in() {
    CANCEL.notify_waiters();
}

pub async fn sign_in(context: &AppContext) -> AppResult<()> {
    let listener = TcpListener::bind("127.0.0.1:0").await?;
    let redirect = format!("http://127.0.0.1:{}", listener.local_addr()?.port());
    let verifier = random_text();
    let state = random_text();
    let challenge = URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()));
    let address = context
        .google
        .authorize_url(&redirect, &challenge, &state)?;
    open_uri(&address).await?;

    let code = tokio::select! {
        answer = timeout(WAIT_LIMIT, wait_for_code(&listener, &state)) => answer.map_err(|_| {
            AppError::Invalid(
                "Google Calendar was not connected because the sign-in took too long. Turn it on to try again.".into(),
            )
        })??,
        () = CANCEL.notified() => {
            return Err(AppError::Invalid("You canceled the Google sign-in.".into()));
        }
    };
    let tokens = context
        .google
        .exchange_code(&code, &verifier, &redirect)
        .await?;
    let refresh_token = tokens.refresh_token.as_deref().ok_or_else(|| {
        AppError::External(
            "Google didn't let nx-todo stay signed in. Remove nx-todo from your Google account's third-party access, then connect again.".into(),
        )
    })?;
    save_refresh_token(context, refresh_token).await?;
    context.google.remember(&tokens).await;
    Ok(())
}

async fn wait_for_code(listener: &TcpListener, state: &str) -> AppResult<String> {
    loop {
        let (mut stream, _) = listener.accept().await?;
        let Ok(Ok(path)) = timeout(READ_LIMIT, read_path(&mut stream)).await else {
            continue;
        };
        match read_answer(&path, state) {
            Answer::Code(code) => {
                reply(&mut stream, "200 OK", &page(CONNECTED)).await;
                return Ok(code);
            }
            Answer::Refused => {
                reply(&mut stream, "200 OK", &page(REFUSED)).await;
                return Err(AppError::Invalid(
                    "Google Calendar was not connected because access was not allowed in the browser.".into(),
                ));
            }
            Answer::Other => reply(&mut stream, "404 Not Found", "").await,
        }
    }
}

async fn read_path(stream: &mut TcpStream) -> AppResult<String> {
    let mut request = Vec::new();
    let mut buffer = [0; 1024];
    while !request.windows(4).any(|window| window == b"\r\n\r\n") {
        let count = stream.read(&mut buffer).await?;
        if count == 0 || request.len() > LARGEST_REQUEST {
            break;
        }
        request.extend_from_slice(&buffer[..count]);
    }
    let text = String::from_utf8_lossy(&request);
    let line = text.lines().next().unwrap_or_default();
    Ok(line.split(' ').nth(1).unwrap_or_default().to_owned())
}

fn read_answer(path: &str, state: &str) -> Answer {
    let Ok(url) = Url::parse(&format!("http://127.0.0.1{path}")) else {
        return Answer::Other;
    };
    let value = |name: &str| {
        url.query_pairs()
            .find(|(key, _)| key == name)
            .map(|(_, value)| value.into_owned())
    };
    if value("state").as_deref() != Some(state) {
        return Answer::Other;
    }
    match (value("code"), value("error")) {
        (Some(code), _) if !code.is_empty() => Answer::Code(code),
        (_, Some(_)) => Answer::Refused,
        _ => Answer::Other,
    }
}

async fn reply(stream: &mut TcpStream, status: &str, body: &str) {
    let response = format!(
        "HTTP/1.1 {status}\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
        body.len()
    );
    if let Err(error) = stream.write_all(response.as_bytes()).await {
        log::warn!("{error}");
    }
}

const CONNECTED: (&str, &str) = (
    "Google Calendar is connected",
    "You can close this tab and go back to nx-todo.",
);
const REFUSED: (&str, &str) = (
    "Google Calendar was not connected",
    "Close this tab and turn Google Calendar on in nx-todo to try again.",
);

fn page((title, text): (&str, &str)) -> String {
    format!(
        "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>{title}</title>\
<style>:root{{color-scheme:light dark}}body{{margin:0;min-height:100vh;display:grid;place-items:center;\
font-family:-apple-system,BlinkMacSystemFont,sans-serif;background:Canvas;color:CanvasText}}\
main{{text-align:center;padding:24px}}h1{{font-size:18px;font-weight:600;margin:0 0 8px}}\
p{{font-size:14px;opacity:.7;margin:0}}</style></head>\
<body><main><h1>{title}</h1><p>{text}</p></main></body></html>"
    )
}

fn random_text() -> String {
    format!("{}{}", Uuid::new_v4().simple(), Uuid::new_v4().simple())
}

#[cfg(test)]
mod tests {
    use super::{Answer, read_answer};

    #[test]
    fn takes_the_code_only_with_the_same_state() {
        assert!(matches!(
            read_answer("/?state=abc&code=4%2F0A", "abc"),
            Answer::Code(code) if code == "4/0A"
        ));
        assert!(matches!(
            read_answer("/?state=other&code=4", "abc"),
            Answer::Other
        ));
    }

    #[test]
    fn reads_a_refusal_and_ignores_other_requests() {
        assert!(matches!(
            read_answer("/?state=abc&error=access_denied", "abc"),
            Answer::Refused
        ));
        assert!(matches!(read_answer("/favicon.ico", "abc"), Answer::Other));
    }
}
