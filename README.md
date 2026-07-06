# VideoSlim 🎬✨

VideoSlim is a powerful, lightning-fast, and beautiful desktop application for bulk video compression, watermark application, silent scene cutting, and GIF creation. Powered by a robust Rust backend (Tauri + FFmpeg) and a gorgeous React frontend, VideoSlim ensures that all your video processing needs are met perfectly without ever leaving your desktop.

## ✨ Features

- **⚡ Blazing Fast Compression:** Leverage FFmpeg in a native Rust backend for maximum encoding speed.
- **🛠️ Pipeline Studio:** Chain operations! Automatically slice silences, watermark your video, and compress it—all in a single click without leaving messy intermediate files behind.
- **✂️ Silent Cutter:** Automatically detect and remove silent parts from your videos, perfect for editing lectures, gaming clips, or podcasts.
- **🖼️ Watermark Engine:** Batch apply text or image watermarks to protect your content. Choose the exact position and size.
- **🔇 Audio Remover:** Strip audio tracks from videos in bulk instantly.
- **🎞️ GIF Creator:** Convert small video snippets into high-quality GIFs in seconds.
- **🎛️ Advanced Control:** Fine-tune the framerate, resolution, codec (H.264, H.265, AV1), and hardware encoding (GPU support) to get the perfect result.
- **🌙 Gorgeous UI:** A stunning, dark-mode native interface that makes video processing an absolute joy.

## 🚀 Getting Started

### Prerequisites

To run or build VideoSlim from source, you will need:
1. [Node.js](https://nodejs.org/)
2. [Rust](https://www.rust-lang.org/)
3. [FFmpeg](https://ffmpeg.org/download.html) (Ensure `ffmpeg.exe` and `ffprobe.exe` are in your system PATH, or placed in a location VideoSlim can detect)

### Development

1. Clone the repository
2. Navigate to the `gui` folder:
   ```bash
   cd gui
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run the development server:
   ```bash
   npm run tauri dev
   ```

### Building for Production

To build the executable file for your OS, run:

```bash
npm run tauri build
```

The compiled installer and executable `.exe` will be located inside `gui/src-tauri/target/release/bundle/`. 
You can take this installer and distribute it anywhere!

## 📦 How to Publish a Release on GitHub

To create a new release on your GitHub repository:
1. Run `npm run tauri build` to generate the `.exe` installer.
2. Go to your repository on GitHub and click on **Releases** on the right sidebar.
3. Click **Draft a new release**.
4. Click **Choose a tag**, type `v1.0.0` (or whatever your version is), and click **Create new tag**.
5. Give your release a title (e.g., `VideoSlim v1.0.0 Initial Release`).
6. In the description, copy and paste the features listed above or write your own release notes!
7. **Crucial Step:** Drag and drop the `.msi` or `.exe` file (from `gui/src-tauri/target/release/bundle/`) into the **Attach binaries by dropping them here** box.
8. Click **Publish release**!

Your users can now download the `.exe` directly from your GitHub page and install VideoSlim.

## 📜 License

MIT License.
