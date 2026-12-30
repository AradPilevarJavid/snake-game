#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde_json::Value;
use std::{
    io::{BufRead, BufReader, Write},
    process::{Child, ChildStdin, ChildStdout, Command, Stdio},
    sync::{Arc, Mutex},
};
use tauri::State;

struct Engine {
    child: Child,
    input: ChildStdin,
    output: BufReader<ChildStdout>,
}

impl Engine {
    fn open() -> Result<Self, String> {
        let path = std::env::current_exe()
            .map_err(|error| error.to_string())?
            .with_file_name(format!("snake-engine{}", std::env::consts::EXE_SUFFIX));
        let mut command = Command::new(path);
        command
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::inherit());
        #[cfg(windows)]
        {
            use std::os::windows::process::CommandExt;
            command.creation_flags(0x08000000); // CREATE_NO_WINDOW
        }
        let mut child = command
            .spawn()
            .map_err(|error| format!("Could not start Python engine: {error}"))?;
        let input = child.stdin.take().expect("piped stdin");
        let output = BufReader::new(child.stdout.take().expect("piped stdout"));
        Ok(Self {
            child,
            input,
            output,
        })
    }

    fn send(&mut self, request: Value) -> Result<Value, String> {
        let payload = serde_json::to_string(&request).map_err(|error| error.to_string())?;
        writeln!(self.input, "{payload}")
            .and_then(|_| self.input.flush())
            .map_err(|error| error.to_string())?;
        let mut reply = String::new();
        if self
            .output
            .read_line(&mut reply)
            .map_err(|error| error.to_string())?
            == 0
        {
            return Err("The Python engine closed unexpectedly.".into());
        }
        serde_json::from_str(&reply)
            .map_err(|error| format!("Invalid response from the Python engine: {error}"))
    }
}

impl Drop for Engine {
    fn drop(&mut self) {
        let _ = self.child.kill();
        let _ = self.child.wait();
    }
}

type Session = Arc<Mutex<Option<Engine>>>;

#[tauri::command]
async fn game_request(request: Value, session: State<'_, Session>) -> Result<Value, String> {
    let session = Arc::clone(&session);
    tauri::async_runtime::spawn_blocking(move || {
        let mut engine = session.lock().map_err(|_| "Could not access the engine.")?;
        if engine.is_none() {
            *engine = Some(Engine::open()?);
        }
        let result = engine.as_mut().expect("running engine").send(request);
        if result.is_err() {
            *engine = None;
        }
        result
    })
    .await
    .map_err(|error| error.to_string())?
}

fn main() {
    tauri::Builder::default()
        .manage(Session::default())
        .invoke_handler(tauri::generate_handler![game_request])
        .run(tauri::generate_context!())
        .expect("could not launch Snake Arcade");
}
