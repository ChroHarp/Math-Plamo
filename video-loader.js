// Load lossless MP4 parts on demand, including from a local file:// presentation.
const packedVideos = new Map();
let partQueue = Promise.resolve();
function packedVideo(name) {
  if (packedVideos.has(name)) return packedVideos.get(name);
  const job = partQueue.then(async () => {
    const meta = videoParts[name], bytes = [];
    for (const file of meta.parts) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "assets/video-parts/" + file;
        let received = false;
        window.acceptMathPlamoVideoPart = encoded => {
          const data = atob(encoded), arr = new Uint8Array(data.length);
          for (let i = 0; i < data.length; i++) arr[i] = data.charCodeAt(i);
          bytes.push(arr);
          received = true;
        };
        function cleanup() { delete window.acceptMathPlamoVideoPart; script.remove(); }
        script.onload = () => { cleanup(); received ? resolve() : reject(Error("Missing video part: " + file)); };
        script.onerror = () => { cleanup(); reject(Error("Unable to load video part: " + file)); };
        document.head.append(script);
      });
    }
    const blob = new Blob(bytes, { type: "video/mp4" });
    if (blob.size !== meta.size) throw Error("Video size mismatch");
    return URL.createObjectURL(blob);
  });
  partQueue = job.catch(() => {});
  packedVideos.set(name, job);
  job.catch(() => packedVideos.delete(name));
  return job;
}
async function playLectureVideo(video, section) {
  const name = video.dataset.packed;
  if (name && !video.getAttribute("src")) {
    const status = section.querySelector(".video-status");
    status.hidden = false;
    status.textContent = "影片載入中…";
    try { video.src = await packedVideo(name); status.hidden = true; }
    catch (error) { status.textContent = "影片載入失敗，請重新進入本頁"; return; }
  }
  if (!section.classList.contains("active")) return;
  video.currentTime = 0;
  video.play().catch(() => {});
}
