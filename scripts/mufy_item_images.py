"""mufy 物品图生成器

联动本机 ComfyUI（HTTP API 127.0.0.1:8188），为 mufy 物品栏批量生成物品图片。
调用方式与 D:\\ai\\u7ed8\\u753b 下的 comfy_test.py / gen_noobai_reroll.py 一致。

用法:
  python mufy_item_images.py <items.json> [--out <输出目录>] [--ckpt <模型名>] [--size 768]

items.json 格式:
  [
    {"name": "旧伞", "desc": "雨天借给常客的深蓝色旧伞", "desc_en": "a closed dark blue umbrella, slightly rusted metal frame, handle wrapped with tape"},
    {"name": "热咖啡", "desc": "便利店热咖啡", "desc_en": "a paper cup of freshly brewed hot coffee with steam rising, cute cat logo on the cup"}
  ]

注意：模型只认英文标签，desc_en 必填，desc 仅用于记录中文说明。

输出:
  <输出目录>/<物品名>.png（默认输出到 items_out/）
  并打印 名称 -> 文件名 清单，供客户上传 mufy 物品栏（物品图片必填）。

可选 --verify：生成后调用 Gemini（vision.py）逐张验证匹配度，低分自动换 seed 重试。
"""

import argparse
import json
import os
import random
import re
import subprocess
import sys
import time

import requests

BASE = "http://127.0.0.1:8188"

DEFAULT_NEGATIVE = (
    "lowres, bad anatomy, bad hands, missing fingers, extra digits, deformed, "
    "blurry, worst quality, low quality, jpeg artifacts, watermark, text, "
    "multiple objects, people, person, hands"
)

# 模型默认参数（沿用现有脚本的分档习惯）
MODEL_PRESETS = {
    "NoobAI-XL-Vpred-v1.0.safetensors": {"steps": 25, "cfg": 2.0, "sampler": "euler_ancestral", "scheduler": "normal"},
    "Illustrious-XL-v1.1.safetensors": {"steps": 28, "cfg": 5.0, "sampler": "euler_ancestral", "scheduler": "normal"},
    "Juggernaut-XL_v9_RunDiffusionPhoto_v2.safetensors": {"steps": 30, "cfg": 7.0, "sampler": "dpmpp_2m", "scheduler": "karras"},
}


def queue_prompt(prompt):
    resp = requests.post(f"{BASE}/prompt", json={"prompt": prompt}, timeout=30)
    resp.raise_for_status()
    return resp.json()["prompt_id"]


def wait_done(prompt_id, timeout=900):
    start = time.time()
    while time.time() - start < timeout:
        resp = requests.get(f"{BASE}/history/{prompt_id}", timeout=30)
        data = resp.json()
        if prompt_id in data:
            return data[prompt_id]
        time.sleep(2)
    raise TimeoutError(f"prompt {prompt_id} timed out")


def download_image(image_info, out_path):
    params = {
        "filename": image_info["filename"],
        "subfolder": image_info.get("subfolder", ""),
        "type": image_info.get("type", "output"),
    }
    resp = requests.get(f"{BASE}/view", params=params, timeout=60)
    resp.raise_for_status()
    with open(out_path, "wb") as f:
        f.write(resp.content)
    return out_path


def build_t2i(ckpt, positive, negative, size, seed, steps, cfg, sampler_name, scheduler, prefix):
    return {
        "1": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": ckpt}},
        "2": {"class_type": "CLIPTextEncode", "inputs": {"text": positive, "clip": ["1", 1]}},
        "3": {"class_type": "CLIPTextEncode", "inputs": {"text": negative, "clip": ["1", 1]}},
        "4": {"class_type": "EmptyLatentImage", "inputs": {"width": size, "height": size, "batch_size": 1}},
        "5": {"class_type": "KSampler", "inputs": {
            "seed": seed,
            "steps": steps,
            "cfg": cfg,
            "sampler_name": sampler_name,
            "scheduler": scheduler,
            "denoise": 1.0,
            "model": ["1", 0],
            "positive": ["2", 0],
            "negative": ["3", 0],
            "latent_image": ["4", 0],
        }},
        "6": {"class_type": "VAEDecode", "inputs": {"samples": ["5", 0], "vae": ["1", 2]}},
        "7": {"class_type": "SaveImage", "inputs": {"filename_prefix": prefix, "images": ["6", 0]}},
    }


def build_positive(desc, style_hint):
    parts = ["1item"]
    if desc:
        parts.append(desc.strip(" 。，,.").rstrip("."))
    parts.extend([
        style_hint,
        "product icon, single object centered",
        "simple clean background, soft lighting",
        "masterpiece, best quality",
    ])
    return ", ".join(parts)


def verify_images(vision_path, image_paths, item_names, item_descs, max_tokens=1024):
    """调用 vision.py（Gemini）逐张判断图片与物品描述的匹配度。
    返回: {'高': [索引], '中': [索引], '低': [索引]}
    """
    prompt_lines = ["以下图片分别对应一件物品，请逐张输出匹配度（只输出 高/中/低）："]
    for i, (name, desc) in enumerate(zip(item_names, item_descs), 1):
        prompt_lines.append(f"{i}. {name}：{desc}")
    prompt_lines.append("请按 1. 高 2. 中 3. 低 的格式逐张回答。")
    prompt = "\n".join(prompt_lines)
    env = dict(os.environ)
    env["PYTHONIOENCODING"] = "utf-8"
    try:
        proc = subprocess.run(
            [sys.executable, vision_path, *image_paths, "--prompt", prompt],
            capture_output=True, text=True, encoding="utf-8", errors="replace",
            env=env, timeout=120,
        )
        output = (proc.stdout or "") + (proc.stderr or "")
    except Exception as e:
        print(f"  !! Gemini 验证失败（{e}），跳过自动验证")
        return None

    result = {"高": [], "中": [], "低": []}
    # 按顺序提取每张图的评级（支持 "1. 高" / "1: 高" / "1）高" 等格式）
    for i in range(1, len(image_paths) + 1):
        m = re.search(rf"{i}[.、):：]\s*(高|中|低)", output)
        if m:
            result[m.group(1)].append(i - 1)
        else:
            result["低"].append(i - 1)  # 未识别按低处理
    return result


def main():
    parser = argparse.ArgumentParser(description="mufy 物品图生成器（联动本机 ComfyUI）")
    parser.add_argument("items", help="物品清单 JSON 文件路径")
    parser.add_argument("--out", default="items_out", help="输出目录（默认 items_out/）")
    parser.add_argument("--ckpt", default="NoobAI-XL-Vpred-v1.0.safetensors", help="模型名")
    parser.add_argument("--size", type=int, default=768, help="图片尺寸 1:1（默认 768）")
    parser.add_argument("--style", default="anime style", help="风格提示词片段（默认 anime style）")
    parser.add_argument("--steps", type=int, default=None, help="采样步数（覆盖预设）")
    parser.add_argument("--cfg", type=float, default=None, help="CFG（覆盖预设）")
    parser.add_argument("--verify", action="store_true", help="生成后用 Gemini 验证匹配度")
    parser.add_argument("--vision-path", default=r"D:\ai绘画\vision.py", help="vision.py 路径")
    parser.add_argument("--max-retries", type=int, default=2, help="低匹配重试次数（默认 2）")
    args = parser.parse_args()

    with open(args.items, encoding="utf-8") as f:
        items = json.load(f)
    if not items:
        print("物品清单为空")
        return 1

    os.makedirs(args.out, exist_ok=True)

    preset = MODEL_PRESETS.get(args.ckpt, {"steps": 25, "cfg": 2.0, "sampler": "euler_ancestral", "scheduler": "normal"})
    steps = args.steps or preset["steps"]
    cfg = args.cfg if args.cfg is not None else preset["cfg"]
    sampler = preset["sampler"]
    scheduler = preset["scheduler"]

    print(f"模型: {args.ckpt} | steps={steps} cfg={cfg} {sampler}/{scheduler} | 尺寸 {args.size}x{args.size}")
    manifest = []
    for i, item in enumerate(items, 1):
        name = item["name"]
        desc = item.get("desc", "")
        desc_en = item.get("desc_en") or desc
        safe_name = "".join(c for c in name if c not in '\\/:*?"<>|').strip() or f"item_{i:02d}"
        out_path = os.path.join(args.out, f"{safe_name}.png")

        attempts = 0
        while True:
            seed = random.randint(0, 2**31 - 1)
            positive = build_positive(desc_en, args.style)
            negative = DEFAULT_NEGATIVE
            prompt = build_t2i(
                args.ckpt, positive, negative, args.size, seed,
                steps, cfg, sampler, scheduler, "mufy_item",
            )
            print(f"[{i}/{len(items)}] 生成中: {name} (seed={seed}, 第 {attempts + 1} 次)")
            pid = queue_prompt(prompt)
            history = wait_done(pid)
            outputs = []
            for node_id, node_out in history.get("outputs", {}).items():
                outputs.extend(node_out.get("images", []))
            if not outputs:
                print(f"  !! {name} 无输出，跳过")
                break
            download_image(outputs[0], out_path)
            print(f"  -> {out_path}")
            attempts += 1
            if not args.verify:
                break
            # 验证匹配度
            print("  验证中（Gemini）...")
            verdict = verify_images(args.vision_path, [out_path], [name], [desc])
            if verdict is None:
                break
            if verdict.get("低") or verdict.get("中"):
                print(f"  匹配度：高{len(verdict['高'])} 中{len(verdict['中'])} 低{len(verdict['低'])}，重新生成")
                if attempts >= args.max_retries:
                    print(f"  已达重试上限 {args.max_retries}，保留当前版本")
                    break
                continue
            print("  匹配度：高，通过")
            break

        manifest.append({"name": name, "file": os.path.basename(out_path)})

    print("\n物品图清单（交付 mufy 物品栏时对照上传）:")
    for m in manifest:
        print(f"  {m['name']} -> {m['file']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
