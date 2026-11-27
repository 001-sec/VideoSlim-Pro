use std::process::{Command, Stdio};
use std::os::windows::process::CommandExt;
const CREATE_NO_WINDOW: u32 = 0x08000000;
use std::fs;
use std::io::{BufRead, BufReader};
use tauri::{AppHandle, Emitter};
use serde::Serialize;

fn parse_time_to_seconds(time_str: &str) -> f64 {
    let parts: Vec<&str> = time_str.split(':').collect();
    if parts.len() >= 3 {
        let h: f64 = parts[0].parse().unwrap_or(0.0);
        let m: f64 = parts[1].parse().unwrap_or(0.0);
        let s: f64 = parts[2].parse().unwrap_or(0.0);
        return h * 3600.0 + m * 60.0 + s;
    }
    0.0
}

fn get_ffmpeg_path() -> String {
    let mut ffmpeg_cmd = "ffmpeg".to_string();
    if let Ok(exe_path) = std::env::current_exe() {
        if let Some(parent) = exe_path.parent() {
            let possible_paths = vec![
                parent.join("ffmpeg-x86_64-pc-windows-msvc.exe"),
                parent.join("ffmpeg.exe"),
                parent.parent().unwrap().parent().unwrap().join("binaries").join("ffmpeg-x86_64-pc-windows-msvc.exe"),
            ];
            for p in possible_paths {
                if p.exists() {
                    ffmpeg_cmd = p.to_string_lossy().to_string();
                    break;
                }
            }
        }
    }
    ffmpeg_cmd
}

#[derive(Serialize)]
pub struct CompressionResult {
    success: bool,
    original_size_bytes: u64,
    new_size_bytes: u64,
    message: String,
    out_path: String,
}

#[tauri::command]
fn get_file_info(file_path: String) -> Result<u64, String> {
    if let Ok(metadata) = fs::metadata(&file_path) {
        Ok(metadata.len())
    } else {
        Ok(0)
    }
}


#[tauri::command]
fn cleanup_files(files: Vec<String>) -> Result<(), String> {
    for f in files {
        let _ = fs::remove_file(f);
    }
    Ok(())
}

#[tauri::command]
fn rename_file(old_path: String, original_path: String) -> Result<String, String> {
    let orig = std::path::Path::new(&original_path);
    let ext = orig.extension().unwrap_or_default().to_string_lossy();
    let stem = orig.file_stem().unwrap_or_default().to_string_lossy();
    let parent = orig.parent().unwrap_or(std::path::Path::new(""));
    
    let new_file_name = format!("{}_VideoSlim.{}", stem, ext);
    let new_path = parent.join(new_file_name);
    
    match fs::rename(&old_path, &new_path) {
        Ok(_) => Ok(new_path.to_string_lossy().to_string()),
        Err(e) => Err(e.to_string())
    }
}

#[tauri::command]
fn check_output_exists(file_path: String) -> bool {
    let path = std::path::Path::new(&file_path);
    let ext = path.extension().unwrap_or_default().to_string_lossy();
    let stem = path.file_stem().unwrap_or_default().to_string_lossy();
    let parent = path.parent().unwrap_or(std::path::Path::new(""));
    let out_file_name = format!("{}_compressed.{}", stem, ext);
    parent.join(out_file_name).exists()
}

#[tauri::command]
fn read_folder(folder_path: String) -> Result<Vec<String>, String> {
    let mut files = Vec::new();
    if let Ok(entries) = std::fs::read_dir(folder_path) {
        for entry in entries.flatten() {
            let path = entry.path();
            if path.is_file() {
                if let Some(ext) = path.extension() {
                    let ext_str = ext.to_string_lossy().to_lowercase();
                    if ["mp4", "mkv", "avi", "mov", "webm"].contains(&ext_str.as_str()) {
                        files.push(path.to_string_lossy().to_string());
                    }
                }
            }
        }
    }
    Ok(files)
}

#[tauri::command]
async fn compress_single_file(
    app: AppHandle,
    file: String,
    preset: String,
    fps: String,
    codec: String,
    gpu: bool
) -> Result<CompressionResult, String> {
    let path = std::path::Path::new(&file);
    if !path.exists() {
        return Err("File does not exist".into());
    }

    let original_size = fs::metadata(path).map(|m| m.len()).unwrap_or(0);

    let ext = path.extension().unwrap_or_default().to_string_lossy();
    let stem = path.file_stem().unwrap_or_default().to_string_lossy();
    let parent = path.parent().unwrap_or(std::path::Path::new(""));
    
    let out_file_name = format!("{}_compressed.{}", stem, ext);
    let out_path = parent.join(out_file_name);

    let mut args = vec!["-y".to_string()];
    
    // If GPU is enabled, we need to try adding hardware decoders before the input, but for safety across different GPUs, we'll just use hardware encoders.
    args.push("-i".to_string());
    args.push(file.clone());

    // Map the UI's Smart Mode to actual compression values!
    // Lower CRF = Higher Quality (Bigger File). Higher CRF = Lower Quality (Smaller File).
    let crf_value = match preset.as_str() {
        "small" => "32",      // Massive compression
        "balanced" => "28",   // Good sweet spot
        _ => "23",            // High quality (can increase file size if source is bad)
    };
    
    // GPU hardware encoders (NVENC) need a slightly higher CQ number to achieve the same file size reduction
    let cq_value = match preset.as_str() {
        "small" => "34",
        "balanced" => "30",
        _ => "25",
    };
    
    // Basic codec mapping with GPU Support
    if codec == "hevc" {
        if gpu {
            args.push("-c:v".to_string());
            args.push("hevc_nvenc".to_string()); // NVIDIA
            args.push("-cq".to_string());
            args.push(cq_value.to_string());
        } else {
            args.push("-c:v".to_string());
            args.push("libx265".to_string());
            args.push("-crf".to_string());
            args.push(crf_value.to_string());
        }
    } else if codec == "av1" {
        args.push("-c:v".to_string());
        args.push("libaom-av1".to_string());
        args.push("-crf".to_string());
        args.push(crf_value.to_string());
    } else { // H264
        if gpu {
            args.push("-c:v".to_string());
            args.push("h264_nvenc".to_string()); // NVIDIA
            args.push("-cq".to_string());
            args.push(cq_value.to_string());
        } else {
            args.push("-c:v".to_string());
            args.push("libx264".to_string());
            args.push("-crf".to_string());
            args.push(crf_value.to_string());
        }
    }

    if preset == "small" {
        args.push("-preset".to_string());
        args.push("fast".to_string()); // Software encoder speed
    } else if preset == "quality" {
        args.push("-preset".to_string());
        args.push("slower".to_string());
    } else {
        args.push("-preset".to_string());
        args.push("medium".to_string());
    }

    if fps != "auto" {
        args.push("-r".to_string());
        args.push(fps.clone());
    }

    args.push(out_path.to_string_lossy().to_string());

    #[derive(Clone, Serialize)]
    struct ProgressPayload {
        file: String,
        progress: f64,
        speed: String,
    }

    let ffmpeg_cmd = get_ffmpeg_path();

    let mut child = Command::new(&ffmpeg_cmd)
        .args(&args)
        .stderr(Stdio::piped())
        .creation_flags(CREATE_NO_WINDOW)
        .spawn()
        .map_err(|e| format!("Failed to execute ffmpeg (path: {}): {}", ffmpeg_cmd, e))?;

    if let Some(stderr) = child.stderr.take() {
        let reader = BufReader::new(stderr);
        let mut total_duration_secs = 0.0;
        
        for line_result in reader.lines() {
            if let Ok(line) = line_result {
                // Parse duration
                if line.contains("Duration: ") {
                    if let Some(duration_str) = line.split("Duration: ").nth(1) {
                        if duration_str.len() >= 11 {
                            let time_slice = &duration_str[0..11];
                            total_duration_secs = parse_time_to_seconds(time_slice);
                        }
                    }
                }
                
                // Parse progress
                if line.contains("time=") && line.contains("speed=") {
                    if let Some(time_str) = line.split("time=").nth(1) {
                        if time_str.len() >= 11 {
                            let current_time_slice = &time_str[0..11];
                            let current_secs = parse_time_to_seconds(current_time_slice);
                            
                            let mut speed_str = String::new();
                            if let Some(s) = line.split("speed=").nth(1) {
                                speed_str = s.split_whitespace().next().unwrap_or("").to_string();
                            }
                            
                            let mut percentage = 0.0;
                            if total_duration_secs > 0.0 {
                                percentage = (current_secs / total_duration_secs) * 100.0;
                                if percentage > 100.0 { percentage = 100.0; }
                            }
                            
                            let _ = app.emit("compression-progress", ProgressPayload {
                                file: file.clone(),
                                progress: percentage,
                                speed: speed_str,
                            });
                        }
                    }
                }
            }
        }
    }

    let status = child.wait().map_err(|e| format!("Failed to wait on child: {}", e))?;

    if status.success() {
        let new_size = fs::metadata(&out_path).map(|m| m.len()).unwrap_or(0);
        Ok(CompressionResult {
            success: true,
            original_size_bytes: original_size,
            new_size_bytes: new_size,
            message: "Success".into(),
            out_path: out_path.to_string_lossy().to_string(),
        })
    } else {
        Err("FFmpeg processing failed".into())
    }
}

#[tauri::command]
async fn apply_watermark(app: tauri::AppHandle, file: String, text: String, position: String) -> Result<String, String> {
    let path = std::path::Path::new(&file);
    if !path.exists() {
        return Err("File does not exist".into());
    }

    let ext = path.extension().unwrap_or_default().to_string_lossy();
    let stem = path.file_stem().unwrap_or_default().to_string_lossy();
    let parent = path.parent().unwrap_or(std::path::Path::new(""));
    let out_path = parent.join(format!("{}_watermarked.{}", stem, ext));

    let ffmpeg_cmd = get_ffmpeg_path();

    let drawtext_filter = match position.as_str() {
        "bottom-right" => format!("drawtext=text='{}':fontcolor=white:fontsize=32:x=w-tw-20:y=h-th-20", text),
        "bottom-left" => format!("drawtext=text='{}':fontcolor=white:fontsize=32:x=20:y=h-th-20", text),
        "top-right" => format!("drawtext=text='{}':fontcolor=white:fontsize=32:x=w-tw-20:y=20", text),
        "top-left" => format!("drawtext=text='{}':fontcolor=white:fontsize=32:x=20:y=20", text),
        "center" => format!("drawtext=text='{}':fontcolor=white:fontsize=48:x=(w-tw)/2:y=(h-th)/2", text),
        _ => format!("drawtext=text='{}':fontcolor=white:fontsize=32:x=w-tw-20:y=h-th-20", text),
    };

    #[derive(Clone, Serialize)]
    struct ProgressPayload {
        file: String,
        progress: f64,
        speed: String,
    }

    let mut child = Command::new(&ffmpeg_cmd)
        .arg("-y")
        .arg("-i")
        .arg(&file)
        .arg("-vf")
        .arg(drawtext_filter)
        .arg("-c:a")
        .arg("copy")
        .arg(&out_path)
        .stderr(Stdio::piped())
        .creation_flags(CREATE_NO_WINDOW)
        .spawn()
        .map_err(|e| format!("Failed to spawn ffmpeg: {}", e))?;

    if let Some(stderr) = child.stderr.take() {
        let reader = BufReader::new(stderr);
        let mut total_duration = 0.0;
        for line_result in reader.lines() {
            if let Ok(line) = line_result {
                if line.contains("Duration: ") {
                    if let Some(duration_str) = line.split("Duration: ").nth(1) {
                        if duration_str.len() >= 11 {
                            total_duration = parse_time_to_seconds(&duration_str[0..11]);
                        }
                    }
                }
                if line.contains("time=") && line.contains("speed=") {
                    if let Some(time_str) = line.split("time=").nth(1) {
                        if time_str.len() >= 11 {
                            let current_secs = parse_time_to_seconds(&time_str[0..11]);
                            let mut speed_str = String::new();
                            if let Some(s) = line.split("speed=").nth(1) {
                                speed_str = s.split_whitespace().next().unwrap_or("").to_string();
                            }
                            let mut percentage = 0.0;
                            if total_duration > 0.0 {
                                percentage = (current_secs / total_duration) * 100.0;
                                if percentage > 100.0 { percentage = 100.0; }
                            }
                            let _ = app.emit("compression-progress", ProgressPayload {
                                file: file.clone(),
                                progress: percentage,
                                speed: speed_str,
                            });
                        }
                    }
                }
            }
        }
    }

    let status = child.wait().map_err(|e| format!("Failed to wait on child: {}", e))?;

    if status.success() {
        Ok(out_path.to_string_lossy().to_string())
    } else {
        Err("FFmpeg processing failed".into())
    }
}

#[tauri::command]
async fn remove_audio(file: String) -> Result<String, String> {
    let path = std::path::Path::new(&file);
    if !path.exists() {
        return Err("File does not exist".into());
    }

    let ext = path.extension().unwrap_or_default().to_string_lossy();
    let stem = path.file_stem().unwrap_or_default().to_string_lossy();
    let parent = path.parent().unwrap_or(std::path::Path::new(""));
    let out_path = parent.join(format!("{}_muted.{}", stem, ext));

    let ffmpeg_cmd = get_ffmpeg_path();

    let status = Command::new(&ffmpeg_cmd)
        .arg("-y")
        .arg("-i")
        .arg(&file)
        .arg("-c:v")
        .arg("copy")
        .arg("-an")
        .arg(&out_path)
        .creation_flags(CREATE_NO_WINDOW)
        .status()
        .map_err(|e| format!("Failed to spawn ffmpeg: {}", e))?;

    if status.success() {
        Ok(out_path.to_string_lossy().to_string())
    } else {
        Err("FFmpeg processing failed".into())
    }
}

#[tauri::command]
async fn create_gif(file: String) -> Result<String, String> {
    let path = std::path::Path::new(&file);
    if !path.exists() {
        return Err("File does not exist".into());
    }

    let stem = path.file_stem().unwrap_or_default().to_string_lossy();
    let parent = path.parent().unwrap_or(std::path::Path::new(""));
    let out_path = parent.join(format!("{}.gif", stem));

    let ffmpeg_cmd = get_ffmpeg_path();

    let status = Command::new(&ffmpeg_cmd)
        .arg("-y")
        .arg("-i")
        .arg(&file)
        .arg("-vf")
        .arg("fps=15,scale=480:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse")
        .arg("-loop")
        .arg("0")
        .arg(&out_path)
        .creation_flags(CREATE_NO_WINDOW)
        .status()
        .map_err(|e| format!("Failed to spawn ffmpeg: {}", e))?;

    if status.success() {
        Ok(out_path.to_string_lossy().to_string())
    } else {
        Err("FFmpeg processing failed".into())
    }
}

#[tauri::command]
async fn silent_cutter(app: tauri::AppHandle, file: String, noise: String, duration: String) -> Result<String, String> {
    let path = std::path::Path::new(&file);
    if !path.exists() {
        return Err("File does not exist".into());
    }

    let ext = path.extension().unwrap_or_default().to_string_lossy();
    let stem = path.file_stem().unwrap_or_default().to_string_lossy();
    let parent = path.parent().unwrap_or(std::path::Path::new(""));
    let out_path = parent.join(format!("{}_nocuts.{}", stem, ext));
    let filter_path = parent.join(format!("{}_filter.txt", stem));

    let ffmpeg_cmd = get_ffmpeg_path();

    let output = Command::new(&ffmpeg_cmd)
        .arg("-i")
        .arg(&file)
        .arg("-vn")
        .arg("-af")
        .arg(format!("silencedetect=noise={}dB:d={}", noise, duration))
        .arg("-f")
        .arg("null")
        .arg("-")
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .map_err(|e| format!("Failed to spawn ffmpeg: {}", e))?;

    let stderr = String::from_utf8_lossy(&output.stderr);
    let mut silences: Vec<(f64, f64)> = Vec::new();
    let mut current_start = None;

    let mut total_duration = 0.0;

    for line in stderr.lines() {
        if line.contains("Duration: ") {
            if let Some(duration_str) = line.split("Duration: ").nth(1) {
                if duration_str.len() >= 11 {
                    let time_slice = &duration_str[0..11];
                    total_duration = parse_time_to_seconds(time_slice);
                }
            }
        } else if line.contains("silence_start: ") {
            if let Some(start_str) = line.split("silence_start: ").nth(1) {
                if let Ok(start) = start_str.split_whitespace().next().unwrap_or("").parse::<f64>() {
                    current_start = Some(start);
                }
            }
        } else if line.contains("silence_end: ") || line.contains("silence_duration: ") {
            if let Some(end_str) = line.split("silence_end: ").nth(1) {
                if let Ok(end) = end_str.split_whitespace().next().unwrap_or("").parse::<f64>() {
                    if let Some(start) = current_start {
                        silences.push((start, end));
                        current_start = None;
                    }
                }
            }
        }
    }

    if total_duration == 0.0 {
        return Err("Could not determine video duration. Is this a valid video?".into());
    }

    if silences.is_empty() {
        // No silence found, or video has no audio track. Skip cutting.
        return Ok(file);
    }

    let mut segments = Vec::new();
    let mut last_end = 0.0;

    for (start, end) in silences {
        if start > last_end {
            segments.push((last_end, start));
        }
        last_end = end;
    }

    if last_end < total_duration {
        segments.push((last_end, total_duration));
    }

    if segments.is_empty() {
        return Err("Entire video is silent!".into());
    }

    let mut filter_complex = String::new();
    let mut concat_inputs = String::new();

    for (i, (start, end)) in segments.iter().enumerate() {
        filter_complex.push_str(&format!("[0:v]trim=start={}:end={},setpts=PTS-STARTPTS[v{}];\n", start, end, i));
        filter_complex.push_str(&format!("[0:a]atrim=start={}:end={},asetpts=PTS-STARTPTS[a{}];\n", start, end, i));
        concat_inputs.push_str(&format!("[v{}][a{}]", i, i));
    }

    filter_complex.push_str(&format!("{}concat=n={}:v=1:a=1[outv][outa]", concat_inputs, segments.len()));

    std::fs::write(&filter_path, filter_complex).map_err(|e| format!("Failed to write filter script: {}", e))?;


    #[derive(Clone, Serialize)]
    struct ProgressPayload {
        file: String,
        progress: f64,
        speed: String,
    }

    let mut child = Command::new(&ffmpeg_cmd)
        .arg("-y")
        .arg("-i")
        .arg(&file)
        .arg("-filter_complex_script")
        .arg(&filter_path)
        .arg("-map")
        .arg("[outv]")
        .arg("-map")
        .arg("[outa]")
        .arg(&out_path)
        .stderr(Stdio::piped())
        .creation_flags(CREATE_NO_WINDOW)
        .spawn()
        .map_err(|e| {
            let _ = std::fs::remove_file(&filter_path);
            format!("Failed to spawn ffmpeg cut: {}", e)
        })?;
        
    let mut expected_duration = 0.0;
    for (start, end) in &segments {
        expected_duration += end - start;
    }

    if let Some(stderr) = child.stderr.take() {
        let reader = BufReader::new(stderr);
        for line_result in reader.lines() {
            if let Ok(line) = line_result {
                if line.contains("time=") && line.contains("speed=") {
                    if let Some(time_str) = line.split("time=").nth(1) {
                        if time_str.len() >= 11 {
                            let current_secs = parse_time_to_seconds(&time_str[0..11]);
                            let mut speed_str = String::new();
                            if let Some(s) = line.split("speed=").nth(1) {
                                speed_str = s.split_whitespace().next().unwrap_or("").to_string();
                            }
                            let mut percentage = 0.0;
                            if expected_duration > 0.0 {
                                percentage = (current_secs / expected_duration) * 100.0;
                                if percentage > 100.0 { percentage = 100.0; }
                            }
                            let _ = app.emit("compression-progress", ProgressPayload {
                                file: file.clone(),
                                progress: percentage,
                                speed: speed_str,
                            });
                        }
                    }
                }
            }
        }
    }

    let status = child.wait().map_err(|e| {
        let _ = std::fs::remove_file(&filter_path);
        format!("Failed to wait on child: {}", e)
    })?;

    let _ = std::fs::remove_file(&filter_path);

    if status.success() {
        Ok(out_path.to_string_lossy().to_string())
    } else {
        Err("FFmpeg processing failed during final cut".into())
    }
}

fn run_ffmpeg(args: Vec<String>) -> Result<(), String> {
    let ffmpeg_cmd = get_ffmpeg_path();
    let status = Command::new(&ffmpeg_cmd)
        .args(&args)
        .creation_flags(CREATE_NO_WINDOW)
        .status()
        .map_err(|e| format!("Failed to spawn ffmpeg: {}", e))?;
    if status.success() {
        Ok(())
    } else {
        Err("FFmpeg processing failed".into())
    }
}

fn sibling_output(file: &str, suffix: &str, ext: &str) -> Result<std::path::PathBuf, String> {
    let path = std::path::Path::new(file);
    if !path.exists() {
        return Err("File does not exist".into());
    }
    let stem = path.file_stem().unwrap_or_default().to_string_lossy();
    let parent = path.parent().unwrap_or(std::path::Path::new(""));
    Ok(parent.join(format!("{}{}.{}", stem, suffix, ext)))
}

// Pro: extract the audio track as MP3.
#[tauri::command]
async fn extract_audio(file: String) -> Result<String, String> {
    let out_path = sibling_output(&file, "_audio", "mp3")?;
    run_ffmpeg(vec![
        "-y".into(), "-i".into(), file,
        "-vn".into(), "-c:a".into(), "libmp3lame".into(), "-q:a".into(), "2".into(),
        out_path.to_string_lossy().to_string(),
    ])?;
    Ok(out_path.to_string_lossy().to_string())
}

// Pro: trim a clip. `start` and `end` accept seconds or HH:MM:SS. Empty `end` keeps the rest.
#[tauri::command]
async fn trim_video(file: String, start: String, end: String) -> Result<String, String> {
    let path = std::path::Path::new(&file);
    let ext = path.extension().unwrap_or_default().to_string_lossy().to_string();
    let out_path = sibling_output(&file, "_trim", &ext)?;
    let valid = |t: &str| t.chars().all(|c| c.is_ascii_digit() || c == ':' || c == '.');
    if !valid(&start) || !valid(&end) {
        return Err("Invalid time. Use seconds or HH:MM:SS".into());
    }
    let mut args: Vec<String> = vec!["-y".into()];
    if !start.trim().is_empty() {
        args.push("-ss".into());
        args.push(start.trim().to_string());
    }
    args.push("-i".into());
    args.push(file);
    if !end.trim().is_empty() {
        args.push("-to".into());
        args.push(end.trim().to_string());
    }
    // Re-encode so cuts are frame accurate.
    args.extend(vec!["-c:v".into(), "libx264".into(), "-preset".into(), "veryfast".into(), "-crf".into(), "20".into(), "-c:a".into(), "aac".into()]);
    args.push(out_path.to_string_lossy().to_string());
    run_ffmpeg(args)?;
    Ok(out_path.to_string_lossy().to_string())
}

// Pro: export for a social platform. Presets: whatsapp, telegram, instagram-reel, youtube-1080.
#[tauri::command]
async fn social_export(file: String, preset: String) -> Result<String, String> {
    let (suffix, vf, crf): (&str, &str, &str) = match preset.as_str() {
        "whatsapp" => ("_whatsapp", "scale='min(854,iw)':-2", "30"),
        "telegram" => ("_telegram", "scale='min(1280,iw)':-2", "26"),
        "instagram-reel" => ("_reel", "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2", "23"),
        "youtube-1080" => ("_youtube", "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2", "20"),
        _ => return Err("Unknown preset".into()),
    };
    let out_path = sibling_output(&file, suffix, "mp4")?;
    run_ffmpeg(vec![
        "-y".into(), "-i".into(), file,
        "-vf".into(), vf.into(),
        "-c:v".into(), "libx264".into(), "-preset".into(), "medium".into(), "-crf".into(), crf.into(),
        "-c:a".into(), "aac".into(), "-b:a".into(), "128k".into(),
        "-movflags".into(), "+faststart".into(),
        out_path.to_string_lossy().to_string(),
    ])?;
    Ok(out_path.to_string_lossy().to_string())
}

// Pro: save one frame as a PNG thumbnail at `time` (seconds or HH:MM:SS).
#[tauri::command]
async fn extract_thumbnail(file: String, time: String) -> Result<String, String> {
    let out_path = sibling_output(&file, "_thumb", "png")?;
    if !time.chars().all(|c| c.is_ascii_digit() || c == ':' || c == '.') || time.trim().is_empty() {
        return Err("Invalid time. Use seconds or HH:MM:SS".into());
    }
    run_ffmpeg(vec![
        "-y".into(), "-ss".into(), time.trim().to_string(), "-i".into(), file,
        "-frames:v".into(), "1".into(),
        out_path.to_string_lossy().to_string(),
    ])?;
    Ok(out_path.to_string_lossy().to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_shell::init())
    .plugin(tauri_plugin_dialog::init())
    .invoke_handler(tauri::generate_handler![compress_single_file, read_folder, get_file_info, check_output_exists, apply_watermark, remove_audio, create_gif, silent_cutter, cleanup_files, rename_file, extract_audio, trim_video, social_export, extract_thumbnail])
    .setup(|_app| {
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
