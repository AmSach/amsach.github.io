import json
from pathlib import Path

SCRATCH = Path(r"C:\Users\amans\.gemini\antigravity\brain\943894af-d312-4903-b36b-935e0caa7698\scratch")
SITE_ROOT = Path(r"E:\amsach.github.io")
DATA_DIR = SITE_ROOT / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

ranked = json.loads((SCRATCH / "ranked_catalog.json").read_text(encoding="utf-8"))
oss = json.loads((SCRATCH / "oss_complete.json").read_text(encoding="utf-8"))

def clean(s: str) -> str:
    return (s or "").replace("\u2014", "-").replace("\u2013", "-")

for item in ranked:
    for k in ("highlight", "summary", "why", "domain", "status", "name"):
        item[k] = clean(item[k])

# Contribution calendar (real GraphQL 2026 weeks)
weeks = oss["stats"]["contributionCalendar"]["weeks"]
cal_days = []
for w in weeks:
    for d in w["contributionDays"]:
        cal_days.append({"date": d["date"], "count": d["contributionCount"]})

merged_prs = []
for p in oss["ext_merged"]:
    repo = p["repo"]
    # Classify upstream PR into clean domain tag
    rl = repo.lower()
    tl = p["title"].lower()
    if any(k in rl or k in tl for k in ["tensorflow", "llm", "rag", "maple", "mcp", "paper", "eval"]):
        cat = "AI & ML"
    elif any(k in rl or k in tl for k in ["security", "xss", "mrustc", "dism", "utils", "bugsink", "infer-action", "ratelimit"]):
        cat = "Systems & Security"
    else:
        cat = "DevTools & OSS"
    merged_prs.append({
        "repo": repo,
        "number": p["number"],
        "title": clean(p["title"]),
        "url": p["url"],
        "category": cat,
    })

open_highlights = [
    {"repo": "microsoft/vscode", "number": 313804, "state": "OPEN", "url": "https://github.com/microsoft/vscode/pull/313804", "title": "fix chat: skip fragment-only markdown links to avoid false 'File not found' warnings"},
    {"repo": "golang/tools", "number": 645, "state": "OPEN", "url": "https://github.com/golang/tools/pull/645", "title": "gopls: prevent crash in ExtractToNewFile when bounds are invalid"},
    {"repo": "semgrep/semgrep", "number": 11670, "state": "OPEN", "url": "https://github.com/semgrep/semgrep/pull/11670", "title": "Add Go SQL injection rule for GORM Raw + query.Get + fmt.Sprintf"},
    {"repo": "airbnb/lottie-web", "number": 3203, "state": "OPEN", "url": "https://github.com/airbnb/lottie-web/pull/3203", "title": "fix: add null check for process in DataManager worker onmessage handler"},
    {"repo": "huggingface/lighteval", "number": 1236, "state": "OPEN", "url": "https://github.com/huggingface/lighteval/pull/1236", "title": "fix: prevent IndexError in Doc.get_golds() for out-of-bounds gold_index"},
    {"repo": "nteract/papermill", "number": 879, "state": "OPEN", "url": "https://github.com/nteract/papermill/pull/879", "title": "fix: parse parameter strings containing '='"},
    {"repo": "mozilla/bugbot", "number": 2901, "state": "OPEN", "url": "https://github.com/mozilla/bugbot/pull/2901", "title": "fix: guard against KeyError in get_priority_change_date by using .get()"},
    {"repo": "octokit/webhooks.js", "number": 1199, "state": "OPEN", "url": "https://github.com/octokit/webhooks.js/pull/1199", "title": "fix: accept string event names in verifyAndReceive"},
    {"repo": "ggml-org/llama.cpp", "number": 31894, "state": "SHOWCASE", "url": "https://github.com/ggml-org/llama.cpp/discussions/31894", "title": "MAPLE Sub-5GB Gemma 4 26B & DeepSeek-V2-Lite 100% In-VRAM Showcase"},
]

# Also include notable closed/submitted PRs separately for 100% epistemic clarity
submitted_archived = [
    {"repo": "golang/go", "number": 78988, "state": "SUBMITTED", "url": "https://github.com/golang/go/pull/78988", "title": "net/mail: fix O(n^2) quadratic string concat in consumePhrase (CVE-2026-42499)"},
    {"repo": "rust-lang/rust", "number": 155862, "state": "SUBMITTED", "url": "https://github.com/rust-lang/rust/pull/155862", "title": "fix: avoid panic in SSA range propagation when assert target is self-dominating"},
    {"repo": "python/cpython", "number": 149042, "state": "SUBMITTED", "url": "https://github.com/python/cpython/pull/149042", "title": "fix http.cookies: replace backtracking regex with linear-time pattern to prevent ReDoS"},
    {"repo": "redis/redis", "number": 15117, "state": "SUBMITTED", "url": "https://github.com/redis/redis/pull/15117", "title": "fix rdb: guard streamFreeNACK calls with NULL checks"},
    {"repo": "openssl/openssl", "number": 30992, "state": "SUBMITTED", "url": "https://github.com/openssl/openssl/pull/30992", "title": "fix: call BN_CTX_end before BN_CTX_free in ossl_sm2_encrypt"},
    {"repo": "BerriAI/litellm", "number": 28738, "state": "SUBMITTED", "url": "https://github.com/BerriAI/litellm/pull/28738", "title": "fix: ensure synthetic usage chunk has choices:[] per OpenAI spec"},
    {"repo": "run-llama/llama_index", "number": 22067, "state": "SUBMITTED", "url": "https://github.com/run-llama/llama_index/pull/22067", "title": "fix(ag-ui): record ToolMessage for frontend tool_call_ids at suspend boundary"},
    {"repo": "kubernetes/kubernetes", "number": 138609, "state": "SUBMITTED", "url": "https://github.com/kubernetes/kubernetes/pull/138609", "title": "fix: allow UID/GID values up to uint32 max (0xffffffff)"},
]

# Hosted papers inside amsach.github.io/papers/
hosted_papers = [
    {
        "title": "MAPLE: Manifold-Activated Pruning of Latent Experts for Sub-2-BPW MoE LLMs",
        "venue": "Zenodo Preprint & Kaggle Model DOI",
        "url": "https://doi.org/10.5281/zenodo.24344372",
        "extraUrl": "https://amsach.github.io/maple/",
        "extraLabel": "Interactive Benchmarks",
        "meta": "DOI: 10.5281/zenodo.24344372 | Show HN #50463281",
        "summary": "Physical GGUF expert excision compressing Gemma 4 26B (4.75 GB), DeepSeek-Coder-V2-Lite (4.83 GB), Inkling 2 Mini (4.85 GB), and Qwen4-35B-A3B into consumer 6GB VRAM."
    },
    {
        "title": "KVQuant: Adaptive Long-Context KV-Cache Compression for Memory-Bounded LLM Inference",
        "venue": "32-Page Preprint Manuscript (v3 PDF)",
        "url": "papers/kvquant-paper-ultradeep-v3.pdf",
        "extraUrl": "https://github.com/AmSach/kvquant",
        "extraLabel": "GitHub Repo",
        "meta": "Hosted PDF | Rate-Distortion & Sink Allocation",
        "summary": "Sink-aware attention head/layer KV budget allocation, quantized cache compression math, and failure-mode derivations."
    },
    {
        "title": "MiddleOut Lattice: Lossless Compression of LLM Artefacts with Codec-Aware Tensor Packing",
        "venue": "Technical Paper (PDF & LaTeX Source)",
        "url": "papers/middleout-lattice-paper.pdf",
        "extraUrl": "papers/middleout-lattice-paper.tex",
        "extraLabel": "LaTeX Source",
        "meta": "Hosted PDF + TeX | WaveRC-2 & SA-IS",
        "summary": "Per-block codec selection and WaveRC-2 division-free range coding outperforming Zstd L22 and Brotli L11."
    },
]

payload = {
    "generatedAt": "2026-12-07",
    "stats": {
        "totalRepos": len(ranked),
        "publicRepos": sum(1 for r in ranked if not r["isPrivate"]),
        "privateRepos": sum(1 for r in ranked if r["isPrivate"]),
        "totalStars": sum(r["stars"] for r in ranked),
        "mergedPRs": len(merged_prs),
        "mergedRepos": len({p["repo"] for p in merged_prs}),
        "openPRs": len(oss["ext_open"]),
        "yearlyCommits": oss["stats"]["totalCommitContributions"],
        "yearlyTotalPRs": oss["stats"]["totalPullRequestContributions"],
        "yearlyContributions": oss["stats"]["contributionCalendar"]["totalContributions"],
    },
    "tierCounts": {t: sum(1 for r in ranked if r["tier"] == t) for t in ["S", "A", "B", "C", "D"]},
    "repos": ranked,
    "mergedPRs": merged_prs,
    "openHighlights": open_highlights,
    "submittedArchived": submitted_archived,
    "hostedPapers": hosted_papers,
    "calendar": cal_days,
}

json_text = json.dumps(payload, indent=2)
assert "\u2014" not in json_text and "\u2013" not in json_text, "Dash leaked into JSON!"

(DATA_DIR / "catalog.json").write_text(json_text, encoding="utf-8")
(DATA_DIR / "catalog.js").write_text("window.__AMSACH_CATALOG__ = " + json_text + ";\n", encoding="utf-8")
print(f"Wrote catalog.json & catalog.js ({len(json_text)} bytes), {len(ranked)} repos, {len(merged_prs)} merged PRs, {len(cal_days)} calendar days.")
