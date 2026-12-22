import { NextRequest, NextResponse } from 'next/server'
import path from 'path'
import { mkdir, writeFile } from 'fs/promises'
import { readVideoStudioState, writeVideoStudioState } from '@/lib/videoStudioDb'

function resolvePublicOrigin(req: NextRequest): string {
  const fwdHost = req.headers.get('x-forwarded-host') || req.headers.get('host')
  const fwdProto = req.headers.get('x-forwarded-proto') || 'https'
  if (fwdHost && !fwdHost.includes('localhost') && !fwdHost.startsWith('127.0.0.1')) {
    return `${fwdProto}://${fwdHost}`
  }
  return process.env.NEXT_PUBLIC_APP_URL || 'https://ebookstudio.aimar.cloud'
}

function buildColabNotebook(baseUrl: string, workerToken: string, driveFolder: string, defaultModel: string) {
  const notebook = {
    nbformat: 4,
    nbformat_minor: 0,
    metadata: {
      colab: {
        name: 'OnePersonCEO_Colab_L4_Video_Worker.ipynb',
        provenance: [],
        gpuType: 'L4',
      },
      kernelspec: { name: 'python3', display_name: 'Python 3' },
      accelerator: 'GPU',
    },
    cells: [
      {
        cell_type: 'markdown',
        metadata: {},
        source: [
          '# OnePersonCEO Hybrid AI Video Studio — Google Colab L4 Worker (Turnkey)\n',
          'กด **`▷ เรียกใช้ทุกเซลล์` (Run All)** ครั้งเดียวจบ! ระบบจะดึงคิวจาก `ebookstudio.aimar.cloud` มาเรนเดอร์ด้วย **Wan 2.1 (GPU L4 24GB)** พร้อม **SSD Model Caching**, **Selective VRAM Unload**, **Auto QA (Black Frame & Near-Static)**, **สำรองลง Google Drive** และอัปโหลดคลิป `.mp4` กลับไปโชว์บนหน้าเว็บอัตโนมัติ\n',
        ],
      },
      {
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: [
          '#@title 1. ตั้งค่าการเชื่อมต่อคิวเว็บ & Mount Google Drive\n',
          `STUDIO_BASE_URL = "${baseUrl}" #@param {type:"string"}\n`,
          `WORKER_TOKEN = "${workerToken}" #@param {type:"string"}\n`,
          `DRIVE_FOLDER = "${driveFolder}" #@param {type:"string"}\n`,
          `MODEL_PRESET = "${defaultModel}" #@param ["wan2.1-t2v-1.3b", "wan2.1-i2v-14b"]\n`,
          'POLL_INTERVAL_SEC = 10 #@param {type:"integer"}\n',
          '\n',
          'from google.colab import drive\n',
          'import os\n',
          'drive.mount("/content/drive")\n',
          'DRIVE_ROOT = f"/content/drive/MyDrive/{DRIVE_FOLDER}"\n',
          'DRIVE_HF_CACHE = f"{DRIVE_ROOT}/hf_cache"\n',
          'DRIVE_OUTPUTS = f"{DRIVE_ROOT}/outputs"\n',
          'LOCAL_SSD_CACHE = "/content/ssd_hf_cache"\n',
          'for d in [DRIVE_ROOT, DRIVE_HF_CACHE, DRIVE_OUTPUTS, LOCAL_SSD_CACHE]:\n',
          '    os.makedirs(d, exist_ok=True)\n',
          'os.environ["HF_HOME"] = LOCAL_SSD_CACHE\n',
          'print("✅ Mounted Drive & Connected to:", STUDIO_BASE_URL)\n',
          '!nvidia-smi --query-gpu=name,memory.total --format=csv,noheader\n',
        ],
      },
      {
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: [
          '#@title 2. ติดตั้ง Wan 2.1 (Diffusers) + SSD Model Caching + Auto QA Scanner\n',
          '!pip install -q --upgrade diffusers transformers accelerate ftfy imageio imageio-ffmpeg opencv-python-headless sentencepiece\n',
          'import os, shutil, json, time, hashlib, requests, gc, torch\n',
          'import numpy as np\n',
          'from diffusers import WanPipeline, AutoencoderKLWan\n',
          'from diffusers.utils import export_to_video\n',
          '\n',
          'MODEL_ID = "Wan-AI/Wan2.1-T2V-1.3B-Diffusers"\n',
          '\n',
          '# SSD Model Caching: ดึงแคชจาก Drive มาลง SSD รอบเดียว (ถ้ามีอยู่แล้ว)\n',
          'if os.path.exists(DRIVE_HF_CACHE) and os.listdir(DRIVE_HF_CACHE) and not os.listdir(LOCAL_SSD_CACHE):\n',
          '    print("⚡ Restoring model cache from Google Drive -> Local SSD...")\n',
          '    shutil.copytree(DRIVE_HF_CACHE, LOCAL_SSD_CACHE, dirs_exist_ok=True)\n',
          '\n',
          'print("📦 Loading Wan 2.1 pipeline into L4 GPU (bfloat16)...")\n',
          'vae = AutoencoderKLWan.from_pretrained(MODEL_ID, subfolder="vae", torch_dtype=torch.float32)\n',
          'pipe = WanPipeline.from_pretrained(MODEL_ID, vae=vae, torch_dtype=torch.bfloat16)\n',
          'pipe.enable_model_cpu_offload()\n',
          'print("✅ Wan 2.1 Ready on L4!")\n',
          '\n',
          '# Sync cache back to Drive once for fast future restarts\n',
          'if not os.listdir(DRIVE_HF_CACHE):\n',
          '    print("💾 Backing up model cache to Google Drive for future SSD Cache Hit...")\n',
          '    shutil.copytree(LOCAL_SSD_CACHE, DRIVE_HF_CACHE, dirs_exist_ok=True)\n',
          '\n',
          'def auto_qa_video(mp4_path):\n',
          '    import cv2\n',
          '    cap = cv2.VideoCapture(mp4_path)\n',
          '    fps = cap.get(cv2.CAP_PROP_FPS) or 16\n',
          '    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))\n',
          '    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))\n',
          '    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))\n',
          '    black_frames, static_pairs, prev = 0, 0, None\n',
          '    step = max(1, total // 24)\n',
          '    sampled = 0\n',
          '    for idx in range(0, total, step):\n',
          '        cap.set(cv2.CAP_PROP_POS_FRAMES, idx)\n',
          '        ok, frame = cap.read()\n',
          '        if not ok: break\n',
          '        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)\n',
          '        if gray.mean() < 8.0: black_frames += 1\n',
          '        if prev is not None and np.abs(gray.astype(float) - prev.astype(float)).mean() < 0.8:\n',
          '            static_pairs += 1\n',
          '        prev = gray\n',
          '        sampled += 1\n',
          '    cap.release()\n',
          '    return {\n',
          '        "blackFrameCheck": "fail" if black_frames > 2 else "pass",\n',
          '        "staticFrameCheck": "fail" if (sampled > 4 and static_pairs > sampled * 0.7) else "pass",\n',
          '        "resolution": f"{w}x{h}",\n',
          '        "fps": int(round(fps)),\n',
          '        "durationActual": round(total / max(1, fps), 1),\n',
          '    }\n',
        ],
      },
      {
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: [
          '#@title 3. เริ่มลูป Worker ดึงคิวจาก ebookStudio -> เรนเดอร์จริง -> สำรอง Drive -> ส่งกลับหน้าเว็บ\n',
          'def clear_vram():\n',
          '    gc.collect()\n',
          '    if torch.cuda.is_available():\n',
          '        torch.cuda.empty_cache()\n',
          '        torch.cuda.ipc_collect()\n',
          '\n',
          'gpu_name = torch.cuda.get_device_name(0) if torch.cuda.is_available() else "CPU"\n',
          'print(f"🎬 Colab Worker Online on {gpu_name} | Polling {STUDIO_BASE_URL} ...")\n',
          '\n',
          'while True:\n',
          '    try:\n',
          '        r = requests.get(\n',
          '            f"{STUDIO_BASE_URL}/api/video-studio/colab-worker",\n',
          '            params={"token": WORKER_TOKEN, "gpu": gpu_name},\n',
          '            timeout=20,\n',
          '        )\n',
          '        job = r.json().get("job")\n',
          '        if not job:\n',
          '            time.sleep(POLL_INTERVAL_SEC)\n',
          '            continue\n',
          '\n',
          '        print(f"📥 Picked up shot: {job[\'shotId\']} | {job[\'title\']}")\n',
          '        seed = int(time.time()) % 1000000\n',
          '        generator = torch.Generator(device="cuda").manual_seed(seed)\n',
          '        is_vertical = job.get("aspectRatio", "9:16") == "9:16"\n',
          '        width, height = (480, 832) if is_vertical else (832, 480)\n',
          '        num_frames = 81  # ~5s smooth 16fps clip (fast & safe on L4 24GB)\n',
          '\n',
          '        out_dir = f"{DRIVE_OUTPUTS}/{job[\'projectId\']}"\n',
          '        os.makedirs(out_dir, exist_ok=True)\n',
          '        mp4_path = f"{out_dir}/{job[\'shotId\']}.mp4"\n',
          '\n',
          '        print(f"🎞️ Rendering {width}x{height} ({num_frames} frames) | seed={seed} ...")\n',
          '        output = pipe(\n',
          '            prompt=job["promptEn"],\n',
          '            negative_prompt=job.get("negativePrompt", "blurry, low quality, distorted"),\n',
          '            height=height,\n',
          '            width=width,\n',
          '            num_frames=num_frames,\n',
          '            guidance_scale=5.0,\n',
          '            num_inference_steps=30,\n',
          '            generator=generator,\n',
          '        ).frames[0]\n',
          '        export_to_video(output, mp4_path, fps=16)\n',
          '\n',
          '        # Save Log + Seed + Hash to Google Drive\n',
          '        job_hash = hashlib.sha256(job["promptEn"].encode()).hexdigest()[:12]\n',
          '        qa = auto_qa_video(mp4_path)\n',
          '        qa["seed"] = seed\n',
          '        with open(f"{out_dir}/{job[\'shotId\']}_meta.json", "w") as mf:\n',
          '            json.dump({"job": job, "seed": seed, "hash": job_hash, "qa": qa}, mf, ensure_ascii=False, indent=2)\n',
          '\n',
          '        # Upload finished MP4 back to ebookstudio.aimar.cloud\n',
          '        with open(mp4_path, "rb") as vf:\n',
          '            up = requests.post(\n',
          '                f"{STUDIO_BASE_URL}/api/video-studio/colab-worker",\n',
          '                data={"token": WORKER_TOKEN, "projectId": job["projectId"], "shotId": job["shotId"], "qaReport": json.dumps(qa)},\n',
          '                files={"video": (f"{job[\'shotId\']}.mp4", vf, "video/mp4")},\n',
          '                timeout=120,\n',
          '            )\n',
          '        print(f"✅ Uploaded to Web Studio & Saved on Drive! Status={up.status_code} | QA={qa}")\n',
          '        clear_vram()\n',
          '    except Exception as e:\n',
          '        print("⚠️ Worker error:", e)\n',
          '        clear_vram()\n',
          '    time.sleep(POLL_INTERVAL_SEC)\n',
        ],
      },
    ],
  }
  return JSON.stringify(notebook, null, 2)
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const state = await readVideoStudioState()

  if (searchParams.get('download') === 'notebook') {
    const origin = resolvePublicOrigin(req)
    const nb = buildColabNotebook(
      origin,
      state.colabConfig.workerToken,
      state.colabConfig.driveFolderName,
      state.colabConfig.defaultModel
    )
    return new NextResponse(nb, {
      status: 200,
      headers: {
        'Content-Type': 'application/x-ipynb+json',
        'Content-Disposition': 'attachment; filename="OnePersonCEO_Colab_L4_Video_Worker.ipynb"',
      },
    })
  }

  const token = searchParams.get('token')
  if (!token || token !== state.colabConfig.workerToken) {
    return NextResponse.json({ error: 'Invalid worker token' }, { status: 401 })
  }

  // Record Colab worker heartbeat
  state.colabConfig.lastHeartbeatAt = new Date().toISOString()
  if (searchParams.get('gpu')) {
    state.colabConfig.lastGpuName = searchParams.get('gpu') || undefined
  }

  // Find next queued shot for colab-l4-comfyui
  for (const project of state.projects) {
    const queuedShot = project.shots.find(
      (s) => s.status === 'queued' && s.engineUsed === 'colab-l4-comfyui'
    )
    if (queuedShot) {
      queuedShot.status = 'rendering'
      queuedShot.updatedAt = new Date().toISOString()
      await writeVideoStudioState(state)
      return NextResponse.json({
        job: {
          projectId: project.id,
          shotId: queuedShot.id,
          title: queuedShot.title,
          aspectRatio: project.aspectRatio,
          resolution: project.resolution,
          durationSec: queuedShot.durationSec,
          promptEn: queuedShot.promptEn,
          negativePrompt: queuedShot.negativePrompt,
          audioCue: queuedShot.audioCue,
          referenceImageUrl: queuedShot.referenceImageUrl || project.referenceFaceUrl || null,
          firstFrameUrl: queuedShot.firstFrameUrl || null,
        },
      })
    }
  }

  await writeVideoStudioState(state)
  return NextResponse.json({ job: null })
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const token = String(formData.get('token') || '')
    const projectId = String(formData.get('projectId') || '')
    const shotId = String(formData.get('shotId') || '')
    const qaRaw = String(formData.get('qaReport') || '{}')
    const videoFile = formData.get('video') as File | null

    const state = await readVideoStudioState()
    if (!token || token !== state.colabConfig.workerToken) {
      return NextResponse.json({ error: 'Invalid worker token' }, { status: 401 })
    }

    const project = state.projects.find((p) => p.id === projectId)
    const shot = project?.shots.find((s) => s.id === shotId)
    if (!project || !shot) {
      return NextResponse.json({ error: 'Project or shot not found' }, { status: 404 })
    }

    if (!videoFile) {
      return NextResponse.json({ error: 'Missing video file' }, { status: 400 })
    }

    const outDir = path.join(process.cwd(), 'public', 'uploads', 'video-studio', project.id)
    await mkdir(outDir, { recursive: true })
    const outPath = path.join(outDir, `${shot.id}.mp4`)
    const bytes = Buffer.from(await videoFile.arrayBuffer())
    await writeFile(outPath, bytes)

    let qaReport = { blackFrameCheck: 'pass' as const, staticFrameCheck: 'pass' as const }
    try {
      qaReport = { ...qaReport, ...JSON.parse(qaRaw) }
    } catch {
      // keep default
    }

    shot.status = 'done'
    shot.outputVideoUrl = `/uploads/video-studio/${project.id}/${shot.id}.mp4?t=${Date.now()}`
    shot.qaReport = { ...qaReport, checkedAt: new Date().toISOString() }
    shot.error = undefined
    shot.updatedAt = new Date().toISOString()
    project.updatedAt = shot.updatedAt
    await writeVideoStudioState(state)

    return NextResponse.json({ ok: true, outputVideoUrl: shot.outputVideoUrl })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    )
  }
}
