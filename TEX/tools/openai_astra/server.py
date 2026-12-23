"""Local stdio MCP server bridging Antigravity to OpenAI Responses API (GPT-6.3 Astra).

Environment variables:
  OPENAI_API_KEY          (required at call time) OpenAI API key.
  OPENAI_MODEL            (optional, default: gpt-6.3-astra) Default model name.
  OPENAI_BASE_URL         (optional) Custom OpenAI-compatible base URL.
  OPENAI_DEFAULT_EFFORT   (optional, default: medium) One of: low, medium, high, xhigh, max.
"""

from __future__ import annotations

import os
import sys
from typing import Any

import openai
from mcp.server.mcpserver import MCPServer
from openai import OpenAI

VALID_EFFORTS = ("low", "medium", "high", "xhigh", "max")
DEFAULT_MODEL = os.environ.get("OPENAI_MODEL", "gpt-6.3-astra").strip() or "gpt-6.3-astra"
DEFAULT_EFFORT = os.environ.get("OPENAI_DEFAULT_EFFORT", "medium").strip().lower() or "medium"
if DEFAULT_EFFORT not in VALID_EFFORTS:
    DEFAULT_EFFORT = "medium"

mcp = MCPServer(
    name="openai-astra",
    title="OpenAI GPT Astra",
    description="Gọi OpenAI Responses API (mặc định gpt-6.3-astra) để hỏi đáp, phân tích và phản biện ngay trong Antigravity.",
    version="1.0.0",
)


def _get_client() -> tuple[OpenAI | None, str | None]:
    api_key = os.environ.get("OPENAI_API_KEY", "").strip()
    if not api_key:
        return None, (
            "Thiếu biến môi trường OPENAI_API_KEY. "
            "Hãy đặt trên Windows bằng lệnh: setx OPENAI_API_KEY \"<API_KEY_CUA_BAN>\" "
            "(hoặc qua System Environment Variables) rồi khởi động lại Antigravity."
        )
    kwargs: dict[str, Any] = {"api_key": api_key, "timeout": 180.0}
    base_url = os.environ.get("OPENAI_BASE_URL", "").strip()
    if base_url:
        kwargs["base_url"] = base_url
    return OpenAI(**kwargs), None


def _resolve_effort(reasoning_effort: str) -> tuple[str | None, str | None]:
    effort = (reasoning_effort or DEFAULT_EFFORT).strip().lower()
    if effort not in VALID_EFFORTS:
        return None, f"reasoning_effort không hợp lệ: '{effort}'. Giá trị hợp lệ: {', '.join(VALID_EFFORTS)}."
    return effort, None


def _format_usage(response: Any, model: str, effort: str) -> str:
    usage = getattr(response, "usage", None)
    if not usage:
        return f"\n\n---\n[model={model} | effort={effort}]"
    inp = getattr(usage, "input_tokens", None)
    out = getattr(usage, "output_tokens", None)
    details = getattr(usage, "output_tokens_details", None)
    rsn = getattr(details, "reasoning_tokens", None) if details else None
    parts = [f"model={model}", f"effort={effort}"]
    if inp is not None:
        parts.append(f"in={inp}")
    if out is not None:
        parts.append(f"out={out}")
    if rsn is not None:
        parts.append(f"reasoning={rsn}")
    return "\n\n---\n[" + " | ".join(parts) + "]"


def _call_responses(
    prompt: str,
    context: str = "",
    instructions: str = "",
    reasoning_effort: str = "",
    model: str = "",
) -> str:
    if not prompt or not prompt.strip():
        return "Lỗi: 'prompt' không được để trống."

    client, err = _get_client()
    if err or client is None:
        return f"Lỗi cấu hình: {err}"

    effort, err = _resolve_effort(reasoning_effort)
    if err or effort is None:
        return f"Lỗi tham số: {err}"

    target_model = (model or DEFAULT_MODEL).strip() or DEFAULT_MODEL
    user_text = f"Ngữ cảnh:\n{context.strip()}\n\nYêu cầu:\n{prompt.strip()}" if context.strip() else prompt.strip()

    req: dict[str, Any] = {
        "model": target_model,
        "reasoning": {"effort": effort},
        "input": [{"role": "user", "content": user_text}],
    }
    if instructions.strip():
        req["instructions"] = instructions.strip()

    try:
        response = client.responses.create(**req)
    except openai.AuthenticationError:
        return "Lỗi xác thực OpenAI: OPENAI_API_KEY không hợp lệ hoặc đã bị thu hồi."
    except openai.NotFoundError as exc:
        return f"Lỗi model/endpoint ({target_model}): không tìm thấy hoặc tài khoản chưa có quyền truy cập. Chi tiết: {exc}"
    except openai.RateLimitError as exc:
        return f"Lỗi giới hạn tốc độ / quota OpenAI: {exc}"
    except openai.APIError as exc:
        return f"Lỗi OpenAI API: {exc}"
    except Exception as exc:  # pragma: no cover - defensive fallback
        return f"Lỗi khi gọi OpenAI Responses API: {type(exc).__name__}: {exc}"

    text = getattr(response, "output_text", "") or "(Mô hình không trả về văn bản.)"
    return text + _format_usage(response, target_model, effort)


@mcp.tool()
def ask_astra(
    prompt: str,
    context: str = "",
    instructions: str = "",
    reasoning_effort: str = "",
    model: str = "",
) -> str:
    """Gửi câu hỏi hoặc yêu cầu phân tích tới OpenAI GPT Astra (Responses API).

    Args:
        prompt: Nội dung câu hỏi hoặc yêu cầu chính.
        context: Ngữ cảnh bổ sung (đoạn văn, mã nguồn, công thức LaTeX...).
        instructions: Chỉ dẫn hệ thống tùy chọn.
        reasoning_effort: Mức suy luận: low, medium, high, xhigh, max (mặc định theo env OPENAI_DEFAULT_EFFORT).
        model: Tên model ghi đè (mặc định theo env OPENAI_MODEL = gpt-6.3-astra).
    """
    return _call_responses(
        prompt=prompt,
        context=context,
        instructions=instructions,
        reasoning_effort=reasoning_effort,
        model=model,
    )


@mcp.tool()
def review_with_astra(
    content: str,
    task: str = "Rà soát lỗi logic, toán học, kỹ thuật và đề xuất cải thiện cụ thể (giữ nguyên ý gốc).",
    reasoning_effort: str = "high",
    model: str = "",
) -> str:
    """Nhờ GPT Astra phản biện độc lập đoạn mã, công thức toán, LaTeX hoặc nội dung báo cáo.

    Args:
        content: Nội dung cần phản biện.
        task: Mục tiêu rà soát cụ thể.
        reasoning_effort: Mức suy luận (mặc định: high).
        model: Tên model ghi đè (mặc định: gpt-6.3-astra).
    """
    return _call_responses(
        prompt=task,
        context=content,
        instructions="Bạn là chuyên gia phản biện kỹ thuật và toán học. Trả lời bằng tiếng Việt, ngắn gọn, chính xác, nêu rõ vị trí và lý do cho từng lỗi phát hiện.",
        reasoning_effort=reasoning_effort,
        model=model,
    )


@mcp.tool()
def astra_status() -> str:
    """Kiểm tra trạng thái cấu hình MCP OpenAI Astra (không bao giờ in giá trị API key)."""
    has_key = bool(os.environ.get("OPENAI_API_KEY", "").strip())
    has_base_url = bool(os.environ.get("OPENAI_BASE_URL", "").strip())
    return (
        f"Server: openai-astra v1.0.0\n"
        f"OPENAI_API_KEY: {'ĐÃ ĐẶT' if has_key else 'CHƯA ĐẶT'}\n"
        f"OPENAI_MODEL (mặc định): {DEFAULT_MODEL}\n"
        f"OPENAI_DEFAULT_EFFORT: {DEFAULT_EFFORT}\n"
        f"OPENAI_BASE_URL tùy chỉnh: {'CÓ' if has_base_url else 'KHÔNG'}\n"
        f"openai SDK: {openai.__version__}"
    )


if __name__ == "__main__":
    print("Starting openai-astra MCP stdio server...", file=sys.stderr, flush=True)
    mcp.run(transport="stdio")
