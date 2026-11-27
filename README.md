# VideoSlim Pro

> **A fork of [AlguevaraSec/VideoSlim](https://github.com/AlguevaraSec/VideoSlim)** by GūevaraSec (MIT). All original work and credit belong to the original author. This fork adds the tools below.

## New in Pro
- **Social Presets**: one-click export for WhatsApp, Telegram, Instagram Reels and YouTube
- **Trim Video**: cut by start and end time
- **Extract Audio**: save the audio track as MP3
- **Thumbnail Grabber**: save any frame as PNG

Windows installer: see [Releases](https://github.com/001-sec/VideoSlim-Pro/releases). Website: https://001-sec.github.io/VideoSlim-Pro/

---

# 🎬 VideoSlim

<div align="center">

<img src="https://i.ibb.co/ympMBN4j/banner-1.png" width="100%" alt="VideoSlim Banner"/>

<br>

### **Modern Video Processing Toolkit**

**Compress • Watermark • Cut Silence • Convert • Automate**

Built with **Rust**, **Tauri v2**, **React**, and **FFmpeg**

<br>

<p>

<a href="https://github.com/AlguevaraSec/VideoSlim/releases"><img src="https://img.shields.io/github/v/release/AlguevaraSec/VideoSlim?style=for-the-badge"/></a> <a href="https://github.com/AlguevaraSec/VideoSlim/stargazers"><img src="https://img.shields.io/github/stars/AlguevaraSec/VideoSlim?style=for-the-badge"/></a> <a href="https://github.com/AlguevaraSec/VideoSlim/network/members"><img src="https://img.shields.io/github/forks/AlguevaraSec/VideoSlim?style=for-the-badge"/></a> <a href="LICENSE"><img src="https://img.shields.io/github/license/AlguevaraSec/VideoSlim?style=for-the-badge"/></a>

</p>

<p>

<img src="https://img.shields.io/badge/Rust-000000?style=flat-square"/>
<img src="https://img.shields.io/badge/Tauri-v2-24C8DB?style=flat-square"/>
<img src="https://img.shields.io/badge/React-61DAFB?style=flat-square"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square"/>
<img src="https://img.shields.io/badge/FFmpeg-Powered-success?style=flat-square"/>
<img src="https://img.shields.io/badge/GPU-NVENC%20%7C%20AMF%20%7C%20QSV-blue?style=flat-square"/>

</p>

### Fast. Native. Private.

*A modern desktop application for high-performance video processing without the complexity of FFmpeg.*

</div>

---

# ✨ Why VideoSlim?

VideoSlim is an open-source desktop application designed for creators, developers, educators, and professionals who need to process videos quickly without sacrificing quality.

Instead of remembering complex FFmpeg commands, VideoSlim provides a beautiful native interface while keeping the full power of FFmpeg under the hood.

Everything happens locally.

No uploads.

No subscriptions.

No cloud processing.

Your videos never leave your computer.

---

# 📸 Application Preview

<div align="center">

## Dashboard

<img src="https://i.ibb.co/zhDfBfLV/Screenshot-2026-07-06-034006.png" width="95%"/>

<br><br>

## Watermark Studio

<img src="https://i.ibb.co/XfC9ZwtZ/Screenshot-2026-07-06-034015.png" width="95%"/>

<br><br>

## Silent Cutter

<img src="https://i.ibb.co/S4TxQBcs/Screenshot-2026-07-06-034024.png" width="95%"/>

<br><br>

## Pipeline Studio

<img src="https://i.ibb.co/LDvzsz3b/Screenshot-2026-07-06-034042.png" width="95%"/>

<br><br>

## Settings

<img src="https://i.ibb.co/fdDh14ZH/Screenshot-2026-07-06-034101.png" width="95%"/>

</div>

---

# 🚀 Features

| Feature                 | Status |
| ----------------------- | :----: |
| Smart Video Compression |    ✅   |
| Batch Processing        |    ✅   |
| Pipeline Studio         |    ✅   |
| Image Watermarks        |    ✅   |
| Text Watermarks         |    ✅   |
| Silent Cutter           |    ✅   |
| Audio Removal           |    ✅   |
| GIF Creator             |    ✅   |
| Intro & Outro Support   |    ✅   |
| H.264 Encoding          |    ✅   |
| H.265 / HEVC            |    ✅   |
| AV1 Encoding            |    ✅   |
| NVIDIA NVENC            |    ✅   |
| AMD AMF                 |    ✅   |
| Intel QuickSync         |    ✅   |
| Compression Analytics   |    ✅   |
| Queue Manager           |    ✅   |
| Fully Offline           |    ✅   |

---

# ⚙️ Pipeline Studio

Chain multiple operations into a single workflow.

```text
Videos
   │
   ▼
Watermark
   │
   ▼
Silent Cutter
   │
   ▼
Audio Removal
   │
   ▼
Compression
   │
   ▼
GIF / Export
```

One click.

No temporary files.

No manual workflow.

---

# 🎬 Smart Compression

Choose the compression level that matches your needs.

* Maximum Quality
* Balanced
* Smallest File
* Social Media Presets
* Custom Bitrate
* Custom CRF
* Resolution Scaling
* FPS Control

---

# 🛡 Watermark Engine

Protect your content with batch watermarking.

* Image Overlay
* Text Overlay
* Live Preview
* Position Control
* Scaling
* Opacity
* Batch Processing

---

# ✂️ Silent Cutter

Automatically remove silent sections from videos.

Perfect for:

* Podcasts
* Lectures
* Gaming Videos
* Tutorials
* Screen Recordings

---

# ⚡ GPU Acceleration

Take advantage of your hardware.

| Encoder                 | Supported |
| ----------------------- | :-------: |
| NVIDIA NVENC            |     ✅     |
| AMD AMF                 |     ✅     |
| Intel QuickSync         |     ✅     |
| Apple VideoToolbox      |     ✅     |
| Multi-thread Processing |     ✅     |

---

# 🏗️ Architecture

```text
React + TypeScript
        │
        ▼
     Tauri IPC
        │
        ▼
      Rust Core
        │
        ▼
 FFmpeg Processing Engine
```

---

# 💻 Tech Stack

| Technology | Purpose           |
| ---------- | ----------------- |
| Rust       | Native Backend    |
| Tauri v2   | Desktop Framework |
| React      | User Interface    |
| TypeScript | Frontend Logic    |
| FFmpeg     | Video Processing  |
| Vite       | Build System      |

---

# 📦 Installation

Download the latest release.

```text
VideoSlim-Setup.exe
```

Run the installer.

Launch the application.

Start processing videos.

No additional dependencies required.

---

# 🚀 Development

Clone the repository

```bash
git clone https://github.com/AlguevaraSec/VideoSlim.git
```

Enter the project

```bash
cd VideoSlim/gui
```

Install dependencies

```bash
npm install
```

Run development mode

```bash
npm run tauri dev
```

Create a production build

```bash
npm run tauri build
```

---

# 🛣️ Roadmap

### Completed

* Smart Compression
* Watermark Studio
* Silent Cutter
* Audio Removal
* GIF Creator
* GPU Encoding
* Queue Management
* Pipeline Studio
* Analytics Dashboard
* Native Desktop Application

### Planned

* AI Compression Suggestions
* Folder Watcher
* Subtitle Burn-in
* Batch Presets
* Scene Detection
* Plugin System
* Automatic Updates

---

# 🤝 Contributing

Contributions, ideas, pull requests, and feature requests are always welcome.

If you'd like to improve VideoSlim, feel free to open an issue or submit a pull request.

---

# 📄 License

Released under the **MIT License**.

See **LICENSE** for more information.

---

<div align="center">

## ⭐ Support the Project

If VideoSlim saves you time, consider giving the repository a ⭐.

It helps the project reach more developers and motivates future development.

<br>

**Made with ❤️ by 0xAlguevara**

**Rust • Tauri • React • FFmpeg**

</div>
